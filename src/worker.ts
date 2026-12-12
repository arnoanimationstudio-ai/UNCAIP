import {
  ACADEMIC_SYSTEM_PROMPT,
  callLlmStream,
  checkRateLimit,
  corsHeaders,
  currentYearMonth,
  DEFAULT_ANNOUNCEMENTS,
  estimateTokens,
  ExecutionContextLike,
  FREE_WORKERS_MODELS,
  getOrReconcileKvQuota,
  incrementKvQuota,
  issueAndSendOtp,
  isTrustedOrigin,
  jsonResponse,
  KVChatSummary,
  KVMessageRecord,
  kvMissingResponse,
  KVTicketRecord,
  KVUserRecord,
  MAX_CHAT_HISTORY_MESSAGES,
  parseCookies,
  readEnvString,
  resolveEffectiveEmailFrom,
  signJwt,
  upsertKvUser,
  verifyHashedOtpInKv,
  verifyJwt,
  WorkerEnv,
} from './shared/core';

async function authenticateRequest(request: Request, env: WorkerEnv): Promise<KVUserRecord | null> {
  const jwtSecret = readEnvString(env, 'JWT_SECRET');
  if (!env?.KV_STORE || !jwtSecret) return null;

  const authHeader = request.headers.get('Authorization') || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const cookies = parseCookies(request.headers.get('Cookie'));
  const token = bearerToken || cookies.eulerlab_session;
  if (!token) return null;

  const payload = await verifyJwt(token, jwtSecret);
  if (!payload || typeof payload.sub !== 'string') return null;
  const raw = await env.KV_STORE.get(`user:${payload.sub}`);
  return raw ? (JSON.parse(raw) as KVUserRecord) : null;
}

function buildSessionCookie(token: string, request: Request): string {
  const url = new URL(request.url);
  const isSecureContext =
    url.protocol === 'https:' || url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  const parts = [
    `eulerlab_session=${encodeURIComponent(token)}`,
    'HttpOnly',
    'Path=/',
    'Max-Age=604800',
  ];
  if (isSecureContext) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  return parts.join('; ');
}

function buildClearSessionCookie(request: Request): string {
  const url = new URL(request.url);
  const isSecureContext =
    url.protocol === 'https:' || url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  const parts = ['eulerlab_session=', 'HttpOnly', 'Path=/', 'Max-Age=0'];
  if (isSecureContext) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  return parts.join('; ');
}

async function sha256Short(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < 16; i++) hex += bytes[i].toString(16).padStart(2, '0');
  return hex;
}

export default {
  async fetch(request: Request, env: WorkerEnv, ctx: ExecutionContextLike): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    // Serve static SPA assets for non-API requests
    if (!path.startsWith('/api/')) {
      if (env.ASSETS) {
        return env.ASSETS.fetch(request);
      }
      return new Response('ASSETS binding not configured.', { status: 404 });
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request, env) });
    }

    if (path === '/api/health' && request.method === 'GET') {
      const resendKey = readEnvString(env, 'RESEND_API_KEY');
      const jwtSecret = readEnvString(env, 'JWT_SECRET');
      const llmBaseUrl = readEnvString(env, 'LLM_BASE_URL');
      const llmApiKey = readEnvString(env, 'LLM_API_KEY');
      const defaultModel = readEnvString(env, 'LLM_DEFAULT_MODEL') || FREE_WORKERS_MODELS[0].id;

      return jsonResponse(
        {
          ok: true,
          runtime: 'workerd',
          hasKV: !!env?.KV_STORE,
          hasResendKey: !!resendKey,
          hasJwtSecret: !!jwtSecret,
          hasLlmBaseUrl: !!llmBaseUrl,
          hasLlmApiKey: !!llmApiKey,
          effectiveEmailFrom: resolveEffectiveEmailFrom(env),
          defaultModel,
          envKeys: Object.keys(env || {}),
          service: 'university-ai-mathmatics',
          month: currentYearMonth(),
        },
        200,
        request,
        env
      );
    }

    // Require KV_STORE binding for all remaining /api/* routes
    if (!env?.KV_STORE) {
      return kvMissingResponse(request, env);
    }

    const kv = env.KV_STORE;
    const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';

    // Validate Origin on state-changing requests to prevent CSRF
    if (
      ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method) &&
      !isTrustedOrigin(request, env)
    ) {
      return jsonResponse({ ok: false, error: 'Untrusted request origin.' }, 403, request, env);
    }

    try {
      if (path === '/api/models' && request.method === 'GET') {
        return jsonResponse({ models: FREE_WORKERS_MODELS }, 200, request, env);
      }

      if (
        (path === '/api/auth/send-otp' || path === '/api/auth/request-otp') &&
        request.method === 'POST'
      ) {
        const allowed = await checkRateLimit(kv, `otp:${clientIp}`, 10, 300);
        if (!allowed) {
          return jsonResponse(
            { ok: false, error: 'Too many OTP requests. Please wait a few minutes.' },
            429,
            request,
            env
          );
        }

        const body = (await request.json()) as { email?: string; phone?: string };
        const email = String(body.email || '').trim().toLowerCase();
        const phone = String(body.phone || '').trim().slice(0, 32);

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return jsonResponse(
            { ok: false, error: 'Please enter a valid academic email address.' },
            400,
            request,
            env
          );
        }

        const result = await issueAndSendOtp(env, email, phone);
        if (!result.ok) {
          return jsonResponse(
            {
              ok: false,
              error: result.error,
              ...(result.envKeys ? { envKeys: result.envKeys } : {}),
            },
            result.status,
            request,
            env
          );
        }

        return jsonResponse(
          { ok: true, deliveryMode: 'resend', message: 'Verification code sent to your email.' },
          200,
          request,
          env
        );
      }

      if (path === '/api/auth/verify-otp' && request.method === 'POST') {
        const allowed = await checkRateLimit(kv, `verify:${clientIp}`, 20, 300);
        if (!allowed) {
          return jsonResponse(
            { ok: false, error: 'Too many verification attempts. Please wait a few minutes.' },
            429,
            request,
            env
          );
        }

        const jwtSecret = readEnvString(env, 'JWT_SECRET');
        if (!jwtSecret) {
          return jsonResponse(
            {
              ok: false,
              error: 'JWT_SECRET is not configured in runtime env.',
              envKeys: Object.keys(env || {}),
            },
            500,
            request,
            env
          );
        }

        const body = (await request.json()) as { email?: string; code?: string };
        const email = String(body.email || '').trim().toLowerCase();
        const code = String(body.code || '').trim();

        if (!email || !/^\d{6}$/.test(code)) {
          return jsonResponse(
            { ok: false, error: 'Invalid email or 6-digit verification code.' },
            400,
            request,
            env
          );
        }

        const verified = await verifyHashedOtpInKv(kv, email, code);
        if (!verified.valid) {
          return jsonResponse({ ok: false, error: verified.error }, 401, request, env);
        }

        const user = await upsertKvUser(kv, email, verified.phone);
        await getOrReconcileKvQuota(kv, env, user.id);

        const token = await signJwt({ sub: user.id, email: user.email }, jwtSecret);
        const cookie = buildSessionCookie(token, request);

        return jsonResponse({ ok: true, user }, 200, request, env, { 'Set-Cookie': cookie });
      }

      if (path === '/api/auth/logout' && request.method === 'POST') {
        const clearCookie = buildClearSessionCookie(request);
        return jsonResponse({ ok: true }, 200, request, env, { 'Set-Cookie': clearCookie });
      }

      if (path === '/api/auth/me' && request.method === 'GET') {
        const user = await authenticateRequest(request, env);
        if (!user) {
          return jsonResponse({ authenticated: false, user: null }, 200, request, env);
        }
        return jsonResponse({ authenticated: true, user }, 200, request, env);
      }

      if (path === '/api/announcements' && request.method === 'GET') {
        const raw = await kv.get('announcements:list');
        if (!raw) {
          const payload = JSON.stringify(DEFAULT_ANNOUNCEMENTS);
          await kv.put('announcements:list', payload);
          return jsonResponse({ announcements: DEFAULT_ANNOUNCEMENTS }, 200, request, env);
        }
        return jsonResponse({ announcements: JSON.parse(raw) }, 200, request, env);
      }

      const user = await authenticateRequest(request, env);
      if (!user) {
        return jsonResponse({ ok: false, error: 'Authentication required.' }, 401, request, env);
      }

      if (path === '/api/preferences' && request.method === 'POST') {
        const body = (await request.json()) as {
          preferredLang?: string;
          preferredTheme?: string;
        };
        if (body.preferredLang === 'fa' || body.preferredLang === 'en') {
          user.preferredLang = body.preferredLang;
        }
        if (
          body.preferredTheme === 'light' ||
          body.preferredTheme === 'dark' ||
          body.preferredTheme === 'christmas'
        ) {
          user.preferredTheme = body.preferredTheme;
        }
        await kv.put(`user:${user.id}`, JSON.stringify(user));
        return jsonResponse({ user }, 200, request, env);
      }

      if (path === '/api/usage' && request.method === 'GET') {
        const quota = await getOrReconcileKvQuota(kv, env, user.id);
        return jsonResponse({ quota }, 200, request, env);
      }

      if (path === '/api/chats' && request.method === 'GET') {
        const raw = await kv.get(`chats:${user.id}`);
        const chats = raw ? (JSON.parse(raw) as KVChatSummary[]) : [];
        return jsonResponse({ chats }, 200, request, env);
      }

      const chatMsgMatch = path.match(/^\/api\/chats\/([^/]+)\/messages$/);
      if (chatMsgMatch && request.method === 'GET') {
        const chatId = chatMsgMatch[1];
        const rawMsgs = await kv.get(`messages:${user.id}:${chatId}`);
        if (!rawMsgs) return jsonResponse({ error: 'Chat not found.' }, 404, request, env);
        return jsonResponse({ messages: JSON.parse(rawMsgs) }, 200, request, env);
      }

      const chatDelMatch = path.match(/^\/api\/chats\/([^/]+)$/);
      if (chatDelMatch && request.method === 'DELETE') {
        const chatId = chatDelMatch[1];
        const raw = await kv.get(`chats:${user.id}`);
        const chats = raw ? (JSON.parse(raw) as KVChatSummary[]) : [];
        const updated = chats.filter((c) => c.id !== chatId);
        await kv.put(`chats:${user.id}`, JSON.stringify(updated));
        await kv.delete(`messages:${user.id}:${chatId}`);
        return jsonResponse({ ok: true }, 200, request, env);
      }

      if ((path === '/api/chat' || path === '/api/chat/stream') && request.method === 'POST') {
        const allowed = await checkRateLimit(kv, `chat:${user.id}`, 25, 60);
        if (!allowed) {
          return jsonResponse(
            { ok: false, error: 'Rate limit exceeded. Please pause briefly.' },
            429,
            request,
            env
          );
        }

        const body = (await request.json()) as Record<string, unknown>;
        if (body.files || body.images || body.attachments || body.binary) {
          return jsonResponse(
            {
              ok: false,
              error: 'Text-only privacy policy: binary files and images cannot be processed or stored.',
            },
            400,
            request,
            env
          );
        }

        const promptText = typeof body.prompt === 'string' ? body.prompt.trim() : '';
        if (!promptText) {
          return jsonResponse({ ok: false, error: 'Prompt text is required.' }, 400, request, env);
        }

        const quota = await getOrReconcileKvQuota(kv, env, user.id);
        if (
          quota.messagesSent >= quota.monthlyMessageLimit ||
          quota.tokensUsed >= quota.monthlyTokenLimit
        ) {
          return jsonResponse(
            { ok: false, error: 'Monthly academic quota reached. Resets on the 1st of next month.' },
            429,
            request,
            env
          );
        }

        const requestedModel =
          readEnvString(env, 'LLM_DEFAULT_MODEL') ||
          (typeof body.modelId === 'string' ? body.modelId.trim() : '') ||
          FREE_WORKERS_MODELS[0].id;

        const now = new Date().toISOString();
        const rawChats = await kv.get(`chats:${user.id}`);
        const chats = rawChats ? (JSON.parse(rawChats) as KVChatSummary[]) : [];
        let chatId = typeof body.chatId === 'string' && body.chatId ? body.chatId : '';
        let chatObj = chats.find((c) => c.id === chatId);

        if (!chatObj) {
          chatId = crypto.randomUUID();
          chatObj = {
            id: chatId,
            userId: user.id,
            title: promptText.slice(0, 64),
            modelId: requestedModel,
            createdAt: now,
            updatedAt: now,
          };
          chats.unshift(chatObj);
        } else {
          chatObj.modelId = requestedModel;
          chatObj.updatedAt = now;
        }
        await kv.put(`chats:${user.id}`, JSON.stringify(chats.slice(0, 50)));

        const rawMsgs = await kv.get(`messages:${user.id}:${chatId}`);
        const msgList = rawMsgs ? (JSON.parse(rawMsgs) as KVMessageRecord[]) : [];
        const userTokens = estimateTokens(promptText);
        const userMsg: KVMessageRecord = {
          id: crypto.randomUUID(),
          chatId,
          userId: user.id,
          role: 'user',
          contentText: promptText,
          modelId: requestedModel,
          estimatedTokens: userTokens,
          createdAt: now,
        };
        msgList.push(userMsg);
        await kv.put(`messages:${user.id}:${chatId}`, JSON.stringify(msgList));

        // Check KV prompt cache for identical single-turn prompt + model
        const promptCacheKey = `prompt_cache:${await sha256Short(`${requestedModel}:${promptText}`)}`;
        const cachedReply = msgList.length === 1 ? await kv.get(promptCacheKey) : null;

        if (cachedReply) {
          const encoder = new TextEncoder();
          const assistantTokens = estimateTokens(cachedReply);
          const assistantMsg: KVMessageRecord = {
            id: crypto.randomUUID(),
            chatId,
            userId: user.id,
            role: 'assistant',
            contentText: cachedReply,
            modelId: requestedModel,
            estimatedTokens: assistantTokens,
            createdAt: new Date().toISOString(),
          };
          msgList.push(assistantMsg);
          await kv.put(`messages:${user.id}:${chatId}`, JSON.stringify(msgList));
          const updatedQuota = await incrementKvQuota(
            kv,
            env,
            user.id,
            1,
            userTokens + assistantTokens
          );

          const sseBody = [
            `data: ${JSON.stringify({ type: 'meta', chatId, chatTitle: chatObj.title, cached: true })}\n\n`,
            `data: ${JSON.stringify({ type: 'delta', text: cachedReply })}\n\n`,
            `data: ${JSON.stringify({ type: 'done', chatId, quota: updatedQuota, cached: true })}\n\n`,
          ].join('');

          return new Response(encoder.encode(sseBody), {
            status: 200,
            headers: {
              'Content-Type': 'text/event-stream; charset=utf-8',
              'Cache-Control': 'no-cache',
              ...corsHeaders(request, env),
            },
          });
        }

        const llmBaseUrl = readEnvString(env, 'LLM_BASE_URL');
        const llmApiKey = readEnvString(env, 'LLM_API_KEY');
        if (!llmBaseUrl || !llmApiKey) {
          const missingVariables: string[] = [];
          if (!llmBaseUrl) missingVariables.push('LLM_BASE_URL');
          if (!llmApiKey) missingVariables.push('LLM_API_KEY');
          return jsonResponse(
            {
              ok: false,
              error: `${missingVariables.join(' and ')} not configured in runtime env.`,
              envKeys: Object.keys(env || {}),
            },
            500,
            request,
            env
          );
        }

        const aiMessages = [
          { role: 'system', content: ACADEMIC_SYSTEM_PROMPT },
          ...msgList
            .slice(-MAX_CHAT_HISTORY_MESSAGES)
            .map((m) => ({ role: m.role, content: m.contentText })),
        ];

        const llmResponse = await callLlmStream(env, requestedModel, aiMessages);
        if (!llmResponse.ok || !llmResponse.body) {
          const errText = (await llmResponse.text()) || `Upstream LLM error ${llmResponse.status}`;
          return jsonResponse({ ok: false, error: errText }, 502, request, env);
        }

        const encoder = new TextEncoder();
        const decoder = new TextDecoder();
        let fullReply = '';

        const { readable, writable } = new TransformStream();
        const writer = writable.getWriter();
        const upstreamBody = llmResponse.body;

        ctx.waitUntil(
          (async () => {
            try {
              await writer.write(
                encoder.encode(
                  `data: ${JSON.stringify({ type: 'meta', chatId, chatTitle: chatObj.title })}\n\n`
                )
              );
              const reader = upstreamBody.getReader();
              let buffer = '';
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';
                for (const line of lines) {
                  if (!line.startsWith('data:')) continue;
                  const payloadStr = line.slice(5).trim();
                  if (payloadStr === '[DONE]') continue;
                  try {
                    const parsed = JSON.parse(payloadStr) as {
                      response?: string;
                      choices?: Array<{ delta?: { content?: string } }>;
                    };
                    const token = parsed.response || parsed.choices?.[0]?.delta?.content || '';
                    if (token) {
                      fullReply += token;
                      await writer.write(
                        encoder.encode(`data: ${JSON.stringify({ type: 'delta', text: token })}\n\n`)
                      );
                    }
                  } catch {
                    // ignore partial SSE JSON frames
                  }
                }
              }

              const assistantTokens = estimateTokens(fullReply);
              const assistantMsg: KVMessageRecord = {
                id: crypto.randomUUID(),
                chatId,
                userId: user.id,
                role: 'assistant',
                contentText: fullReply,
                modelId: requestedModel,
                estimatedTokens: assistantTokens,
                createdAt: new Date().toISOString(),
              };
              msgList.push(assistantMsg);
              await kv.put(`messages:${user.id}:${chatId}`, JSON.stringify(msgList));
              if (fullReply.trim()) {
                await kv.put(promptCacheKey, fullReply, { expirationTtl: 3600 });
              }

              const updatedQuota = await incrementKvQuota(
                kv,
                env,
                user.id,
                1,
                userTokens + assistantTokens
              );

              await writer.write(
                encoder.encode(
                  `data: ${JSON.stringify({ type: 'done', chatId, quota: updatedQuota })}\n\n`
                )
              );
            } catch (err) {
              const message = err instanceof Error ? err.message : 'Streaming failed.';
              await writer.write(
                encoder.encode(`data: ${JSON.stringify({ type: 'error', error: message })}\n\n`)
              );
            } finally {
              await writer.close();
            }
          })()
        );

        return new Response(readable, {
          status: 200,
          headers: {
            'Content-Type': 'text/event-stream; charset=utf-8',
            'Cache-Control': 'no-cache',
            ...corsHeaders(request, env),
          },
        });
      }

      if (path === '/api/tickets' && request.method === 'GET') {
        const raw = await kv.get(`tickets:${user.id}`);
        const tickets = raw ? (JSON.parse(raw) as KVTicketRecord[]) : [];
        return jsonResponse({ tickets }, 200, request, env);
      }

      if (path === '/api/tickets' && request.method === 'POST') {
        const body = (await request.json()) as {
          subject?: string;
          category?: string;
          description?: string;
        };
        const subject = String(body.subject || '').trim();
        const category = String(body.category || 'academic_feedback').trim() as KVTicketRecord['category'];
        const description = String(body.description || '').trim();
        const allowedCategories: Array<KVTicketRecord['category']> = [
          'proof_bug',
          'account',
          'feature_request',
          'academic_feedback',
        ];
        if (!subject || !description || !allowedCategories.includes(category)) {
          return jsonResponse(
            { ok: false, error: 'Subject, valid category, and description are required.' },
            400,
            request,
            env
          );
        }
        const now = new Date().toISOString();
        const ticket: KVTicketRecord = {
          id: crypto.randomUUID(),
          userId: user.id,
          subject: subject.slice(0, 140),
          category,
          description: description.slice(0, 3000),
          status: 'open',
          adminReply: '',
          createdAt: now,
          updatedAt: now,
        };
        const raw = await kv.get(`tickets:${user.id}`);
        const tickets = raw ? (JSON.parse(raw) as KVTicketRecord[]) : [];
        tickets.unshift(ticket);
        await kv.put(`tickets:${user.id}`, JSON.stringify(tickets.slice(0, 50)));
        return jsonResponse({ ticket }, 201, request, env);
      }

      return jsonResponse({ ok: false, error: 'Not Found' }, 404, request, env);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Internal Server Error';
      return jsonResponse({ ok: false, error: msg }, 500, request, env);
    }
  },
};
