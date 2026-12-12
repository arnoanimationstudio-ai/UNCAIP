import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker';
import {
  callLlmStream,
  hashOtpCode,
  issueAndSendOtp,
  KVNamespaceBinding,
  MAX_CHAT_HISTORY_MESSAGES,
  MAX_COMPLETION_TOKENS,
  readEnvString,
  resolveEffectiveEmailFrom,
  sendOtpEmailViaResend,
  signJwt,
  verifyHashedOtpInKv,
  verifyJwt,
  WorkerEnv,
} from './core';

function createMemoryKv(): KVNamespaceBinding {
  const store = new Map<string, string>();
  return {
    async get(key: string) {
      return store.get(key) ?? null;
    },
    async put(key: string, value: string) {
      store.set(key, value);
    },
    async delete(key: string) {
      store.delete(key);
    },
  };
}

test('readEnvString trims whitespace and handles undefined safely', () => {
  assert.equal(readEnvString({ RESEND_API_KEY: '  re_123  ' }, 'RESEND_API_KEY'), 're_123');
  assert.equal(readEnvString(undefined, 'RESEND_API_KEY'), '');
});

test('missing KV_STORE returns HTTP 500 with exact Cloudflare Settings message on /api/auth/* and /api/chat', async () => {
  const routes = [
    new Request('https://example.com/api/auth/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@math.edu' }),
    }),
    new Request('https://example.com/api/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'student@math.edu', code: '123456' }),
    }),
    new Request('https://example.com/api/auth/me'),
    new Request('https://example.com/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'Prove Fermat Little Theorem' }),
    }),
  ];

  for (const req of routes) {
    const res = await worker.fetch(req, {}, { waitUntil() {} });
    assert.equal(res.status, 500);
    const body = (await res.json()) as { ok: boolean; error: string };
    assert.deepEqual(body, {
      ok: false,
      error: 'KV_STORE is not bound in Cloudflare Settings > Bindings',
    });
  }
});

test('GET /api/health reports boolean presence flags without exposing secrets', async () => {
  const secretValue = 're_live_super_secret_999';
  const res = await worker.fetch(
    new Request('https://example.com/api/health'),
    {
      KV_STORE: createMemoryKv(),
      RESEND_API_KEY: `  ${secretValue}  `,
      EMAIL_FROM: 'personal@gmail.com',
      JWT_SECRET: 'jwt-secret-123',
      LLM_BASE_URL: 'https://llm.example.com/v1',
      LLM_API_KEY: 'llm-secret',
    },
    { waitUntil() {} }
  );

  assert.equal(res.status, 200);
  const body = (await res.json()) as Record<string, unknown>;
  assert.equal(body.ok, true);
  assert.equal(body.runtime, 'workerd');
  assert.equal(body.hasKV, true);
  assert.equal(body.hasResendKey, true);
  assert.equal(body.hasJwtSecret, true);
  assert.equal(body.effectiveEmailFrom, 'onboarding@resend.dev');
  assert.equal(JSON.stringify(body).includes(secretValue), false);
});

test('resolveEffectiveEmailFrom trims custom domains and falls back safely for empty/public domains', () => {
  assert.equal(resolveEffectiveEmailFrom({ EMAIL_FROM: '   ' }), 'onboarding@resend.dev');
  assert.equal(resolveEffectiveEmailFrom({ EMAIL_FROM: 'user@gmail.com' }), 'onboarding@resend.dev');
  assert.equal(resolveEffectiveEmailFrom({ EMAIL_FROM: 'user@yahoo.com' }), 'onboarding@resend.dev');
  assert.equal(
    resolveEffectiveEmailFrom({ EMAIL_FROM: '  Math Dept <auth@math.edu>  ' }),
    'Math Dept <auth@math.edu>'
  );
});

test('issueAndSendOtp never falls back to console-preview when KV_STORE is bound and RESEND_API_KEY is missing', async () => {
  const kv = createMemoryKv();
  const env: WorkerEnv = { KV_STORE: kv };
  const result = await issueAndSendOtp(env, 'student@math.edu', '');
  assert.equal(result.ok, false);
  assert.equal(result.status, 500);
  assert.equal(result.deliveryMode, undefined);
  assert.equal(await kv.get('otp:student@math.edu'), null);
});

test('sendOtpEmailViaResend calls Resend with trimmed Bearer token and EMAIL_FROM, returning 502 on Resend error', async () => {
  const seenCalls: Array<{ url: string; auth: string; from: string }> = [];
  const mockOkFetch: typeof fetch = async (input, init) => {
    const headers = init?.headers as Record<string, string>;
    const body = JSON.parse(String(init?.body || '{}'));
    seenCalls.push({
      url: String(input),
      auth: headers.Authorization,
      from: body.from,
    });
    return new Response(JSON.stringify({ id: 'email_123' }), { status: 200 });
  };

  const okRes = await sendOtpEmailViaResend(
    { RESEND_API_KEY: '  re_test_abc  ', EMAIL_FROM: '  auth@math.edu  ' },
    'student@math.edu',
    '654321',
    mockOkFetch
  );
  assert.equal(okRes.ok, true);
  assert.equal(okRes.deliveryMode, 'resend');
  assert.equal(seenCalls[0].url, 'https://api.resend.com/emails');
  assert.equal(seenCalls[0].auth, 'Bearer re_test_abc');
  assert.equal(seenCalls[0].from, 'auth@math.edu');

  const failFetch: typeof fetch = async () => new Response('Forbidden sender', { status: 403 });
  const failRes = await sendOtpEmailViaResend(
    { RESEND_API_KEY: 're_test_abc' },
    'student@math.edu',
    '654321',
    failFetch
  );
  assert.equal(failRes.ok, false);
  assert.equal(failRes.status, 502);
  assert.equal(failRes.error, 'Forbidden sender');
});

test('issueAndSendOtp stores SHA-256 hashed 6-digit OTP in KV_STORE and verifyHashedOtpInKv validates it', async () => {
  const kv = createMemoryKv();
  let sentOtp = '';
  const mockFetch: typeof fetch = async (_input, init) => {
    const parsed = JSON.parse(String(init?.body || '{}'));
    sentOtp = parsed.subject.replace('Your Verification Code: ', '').trim();
    return new Response(JSON.stringify({ id: 'msg_1' }), { status: 200 });
  };

  const env: WorkerEnv = { KV_STORE: kv, RESEND_API_KEY: 're_hash_test' };
  const issued = await issueAndSendOtp(env, 'alice@math.edu', '+1234', mockFetch);
  assert.equal(issued.ok, true);
  assert.match(sentOtp, /^\d{6}$/);

  const rawStored = await kv.get('otp:alice@math.edu');
  assert.ok(rawStored);
  assert.equal(rawStored.includes(sentOtp), false);
  const expectedHash = await hashOtpCode('alice@math.edu', sentOtp);
  assert.equal(JSON.parse(rawStored).otpHash, expectedHash);

  const badCheck = await verifyHashedOtpInKv(kv, 'alice@math.edu', '000000');
  assert.equal(badCheck.valid, false);

  const goodCheck = await verifyHashedOtpInKv(kv, 'alice@math.edu', sentOtp);
  assert.equal(goodCheck.valid, true);
  assert.equal(goodCheck.phone, '+1234');
  assert.equal(await kv.get('otp:alice@math.edu'), null);
});

test('full KV auth + /api/auth/me + /api/chat flow persists user, prompt cache, and monthly quota in KV_STORE', async () => {
  const kv = createMemoryKv();
  const jwtSecret = 'test-jwt-secret-xyz';
  let capturedOtp = '';

  // Pre-seed OTP via issueAndSendOtp
  const sendRes = await issueAndSendOtp(
    { KV_STORE: kv, RESEND_API_KEY: 're_live_1' },
    'euler@math.edu',
    '',
    async (_u, init) => {
      const parsed = JSON.parse(String(init?.body || '{}'));
      capturedOtp = parsed.subject.replace('Your Verification Code: ', '').trim();
      return new Response(JSON.stringify({ id: 'ok' }), { status: 200 });
    }
  );
  assert.equal(sendRes.ok, true);

  // Verify OTP via worker
  const verifyReq = new Request('https://example.com/api/auth/verify-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'euler@math.edu', code: capturedOtp }),
  });
  const verifyRes = await worker.fetch(
    verifyReq,
    { KV_STORE: kv, JWT_SECRET: jwtSecret },
    { waitUntil() {} }
  );
  assert.equal(verifyRes.status, 200);
  const setCookie = verifyRes.headers.get('Set-Cookie') || '';
  assert.match(setCookie, /HttpOnly/);
  assert.match(setCookie, /SameSite=None/);
  assert.match(setCookie, /Partitioned/);
  const cookiePair = setCookie.split(';')[0];

  // /api/auth/me authenticates using KV_STORE + JWT cookie
  const meRes = await worker.fetch(
    new Request('https://example.com/api/auth/me', { headers: { Cookie: cookiePair } }),
    { KV_STORE: kv, JWT_SECRET: jwtSecret },
    { waitUntil() {} }
  );
  const meBody = (await meRes.json()) as { authenticated: boolean; user: { email: string } };
  assert.equal(meBody.authenticated, true);
  assert.equal(meBody.user.email, 'euler@math.edu');

  // Seed prompt cache for /api/chat and verify SSE + quota increment in KV_STORE
  const prompt = 'State Euler identity';
  const model = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`${model}:${prompt}`)
  );
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < 16; i++) hex += bytes[i].toString(16).padStart(2, '0');
  await kv.put(`prompt_cache:${hex}`, '$e^{i\\pi} + 1 = 0$');

  const chatRes = await worker.fetch(
    new Request('https://example.com/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookiePair },
      body: JSON.stringify({ prompt, modelId: model }),
    }),
    { KV_STORE: kv, JWT_SECRET: jwtSecret },
    { waitUntil() {} }
  );
  assert.equal(chatRes.status, 200);
  const sse = await chatRes.text();
  assert.match(sse, /"cached":true/);
  assert.match(sse, /"messagesSent":1/);

  // Logout clears the session cookie
  const logoutRes = await worker.fetch(
    new Request('https://example.com/api/auth/logout', {
      method: 'POST',
      headers: { Cookie: cookiePair },
    }),
    { KV_STORE: kv, JWT_SECRET: jwtSecret },
    { waitUntil() {} }
  );
  assert.equal(logoutRes.status, 200);
  assert.match(logoutRes.headers.get('Set-Cookie') || '', /eulerlab_session=;.*Max-Age=0/);
});

test('JWT sign/verify and callLlmStream enforce max_tokens=1024 and max 6 messages', async () => {
  const token = await signJwt({ sub: 'u1' }, 'sec');
  const verified = await verifyJwt(token, 'sec');
  assert.equal(verified?.sub, 'u1');

  let capturedBody: Record<string, unknown> = {};
  await callLlmStream(
    { LLM_BASE_URL: 'https://llm.example.com/v1', LLM_API_KEY: 'key', LLM_DEFAULT_MODEL: 'm1' },
    'm1',
    [
      { role: 'system', content: 'sys' },
      ...Array.from({ length: 10 }, (_, idx) => ({ role: 'user', content: `q-${idx}` })),
    ],
    async (_url, init) => {
      capturedBody = JSON.parse(String(init?.body || '{}'));
      return new Response('data: [DONE]\n\n', { status: 200 });
    }
  );
  assert.equal(capturedBody.max_tokens, MAX_COMPLETION_TOKENS);
  assert.equal((capturedBody.messages as unknown[]).length, 1 + MAX_CHAT_HISTORY_MESSAGES);
});
