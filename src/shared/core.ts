export interface KVNamespaceBinding {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
}

export interface FetcherBinding {
  fetch(request: Request | string, init?: RequestInit): Promise<Response>;
}

export interface ExecutionContextLike {
  waitUntil(promise: Promise<unknown>): void;
}

export interface WorkerEnv {
  KV_STORE?: KVNamespaceBinding;
  ASSETS?: FetcherBinding;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  JWT_SECRET?: string;
  LLM_BASE_URL?: string;
  LLM_API_KEY?: string;
  LLM_DEFAULT_MODEL?: string;
  UNIVERSITY_NAME_EN?: string;
  UNIVERSITY_NAME_FA?: string;
  UNIVERSITY_CODE?: string;
  MONTHLY_MESSAGE_LIMIT?: string;
  MONTHLY_TOKEN_LIMIT?: string;
  ALLOWED_ORIGIN?: string;
}

export const MAX_CHAT_HISTORY_MESSAGES = 6;
export const MAX_COMPLETION_TOKENS = 1024;
const UNVERIFIED_PUBLIC_SENDER_DOMAINS = new Set(['gmail.com', 'yahoo.com', 'hotmail.com']);

export function readEnvString(env: WorkerEnv | undefined, key: keyof WorkerEnv): string {
  const value = env?.[key];
  if (typeof value === 'string') return value.trim();
  if (value !== undefined && value !== null && typeof value !== 'object') {
    return String(value).trim();
  }
  return '';
}

export function resolveEffectiveEmailFrom(env?: WorkerEnv): string {
  const raw = (readEnvString(env, 'EMAIL_FROM') || 'onboarding@resend.dev').trim();
  const bracketMatch = raw.match(/<([^>]+)>/);
  const address = (bracketMatch ? bracketMatch[1] : raw).trim().toLowerCase();
  const atIdx = address.lastIndexOf('@');
  const domain = atIdx >= 0 ? address.slice(atIdx + 1) : '';
  if (!domain || UNVERIFIED_PUBLIC_SENDER_DOMAINS.has(domain)) {
    return 'onboarding@resend.dev';
  }
  return raw;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const FREE_WORKERS_MODELS = [
  {
    id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
    name: 'Meta Llama 3.3 70B',
    badge: 'General Proofs',
    provider: 'Meta / Workers AI',
  },
  {
    id: '@cf/google/gemma-3-12b-it',
    name: 'Google Gemma 3 12B',
    badge: 'Concise Theory',
    provider: 'Google / Workers AI',
  },
  {
    id: '@cf/deepseek-ai/deepseek-r1-distill-qwen-32b',
    name: 'DeepSeek R1 Qwen 32B',
    badge: 'Deep Reasoning',
    provider: 'DeepSeek / Workers AI',
  },
  {
    id: '@cf/qwen/qwen2.5-coder-32b-instruct',
    name: 'Qwen 2.5 Coder 32B',
    badge: 'Numerical & Python',
    provider: 'Alibaba / Workers AI',
  },
];

export const ACADEMIC_SYSTEM_PROMPT = `You are an academic Mathematics and Applications (ریاضی و کاربردها) AI research assistant.
Assist university students with rigorous mathematical proofs, theorems, differential equations, numerical analysis, stochastic modeling, optimization, and literature reviews.
Format mathematical expressions using LaTeX ($...$ for inline math, $$...$$ for display equations) and use clean Markdown with syntax-highlighted code blocks when code is requested.
Respond in the same language as the user (English or Persian/Farsi) with clear, structured academic precision.`;

export interface KVUserRecord {
  id: string;
  email: string;
  phone: string;
  displayName: string;
  preferredLang: 'en' | 'fa';
  preferredTheme: 'light' | 'dark' | 'christmas';
  createdAt: string;
  lastLoginAt: string;
}

export interface KVChatSummary {
  id: string;
  userId: string;
  title: string;
  modelId: string;
  createdAt: string;
  updatedAt: string;
}

export interface KVMessageRecord {
  id: string;
  chatId: string;
  userId: string;
  role: 'user' | 'assistant';
  contentText: string;
  modelId: string;
  estimatedTokens: number;
  createdAt: string;
}

export interface KVQuotaRecord {
  userId: string;
  periodYm: string;
  messagesSent: number;
  tokensUsed: number;
  monthlyMessageLimit: number;
  monthlyTokenLimit: number;
  updatedAt: string;
}

export interface KVTicketRecord {
  id: string;
  userId: string;
  subject: string;
  category: 'proof_bug' | 'account' | 'feature_request' | 'academic_feedback';
  description: string;
  status: 'open' | 'in_review' | 'resolved';
  adminReply: string;
  createdAt: string;
  updatedAt: string;
}

export interface KVAnnouncementRecord {
  id: string;
  titleEn: string;
  titleFa: string;
  bodyEn: string;
  bodyFa: string;
  category: 'academic' | 'model_update' | 'system';
  publishedAt: string;
}

export const DEFAULT_ANNOUNCEMENTS: KVAnnouncementRecord[] = [
  {
    id: 'ann-1',
    titleEn: 'Fall Semester Real Analysis & PDE Assistant Pack',
    titleFa: 'بسته دستیار پژوهشی آنالیز حقیقی و معادلات دیفرانسیل جزئی',
    bodyEn:
      'All Mathematics and Applications students now have streaming LaTeX proof checking with strict text-only academic privacy.',
    bodyFa:
      'تمامی دانشجویان رشته ریاضی و کاربردها اکنون به بررسی برهان‌های ریاضی با رندر زنده LaTeX دسترسی دارند.',
    category: 'academic',
    publishedAt: '2026-12-01T09:00:00Z',
  },
  {
    id: 'ann-2',
    titleEn: 'Mathematical Reasoning & Numerical Code Support',
    titleFa: 'پشتیبانی از استدلال ریاضی و محاسبات عددی',
    bodyEn:
      'Switch models directly in the workspace header for symbolic derivations, numerical methods in Python/MATLAB, and theorem verification.',
    bodyFa:
      'برای اثبات‌های نمادین، روش‌های عددی در پایتون و متلب و بررسی قضایا می‌توانید مدل هوش مصنوعی را از نوار بالا تغییر دهید.',
    category: 'model_update',
    publishedAt: '2026-12-05T14:30:00Z',
  },
  {
    id: 'ann-3',
    titleEn: 'Text-Only Academic Privacy Guarantee',
    titleFa: 'تضمین حریم خصوصی و ذخیره‌سازی صرفاً متنی گفتگوها',
    bodyEn:
      'Per department governance rules, only plain-text prompts and responses are persisted in KV_STORE; no files or binary uploads are stored.',
    bodyFa:
      'مطابق قوانین حریم خصوصی دانشکده، تنها متن خالص پرسش و پاسخ‌ها ذخیره می‌شود و هیچ فایل یا تصویر باینری نگهداری نمی‌گردد.',
    category: 'system',
    publishedAt: '2026-12-09T11:15:00Z',
  },
];

export function currentYearMonth(date: Date = new Date()): string {
  return date.toISOString().slice(0, 7);
}

export function estimateTokens(text: string): number {
  return Math.max(1, Math.ceil((text || '').length / 4));
}

export function isTrustedOrigin(request: Request, env: WorkerEnv): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  try {
    const reqUrl = new URL(request.url);
    const originUrl = new URL(origin);
    const forwardedHost = (request.headers.get('X-Forwarded-Host') || '').split(',')[0].trim();
    const hostHeader = (request.headers.get('Host') || '').trim();
    if (originUrl.origin === reqUrl.origin) return true;
    if (forwardedHost && originUrl.host === forwardedHost) return true;
    if (hostHeader && originUrl.host === hostHeader) return true;
    const allowedOrigin = readEnvString(env, 'ALLOWED_ORIGIN');
    if (allowedOrigin && originUrl.origin === allowedOrigin) return true;
  } catch {
    return false;
  }
  return false;
}

export function corsHeaders(request: Request, env: WorkerEnv): Record<string, string> {
  const origin = request.headers.get('Origin');
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
  };
  if (origin && isTrustedOrigin(request, env)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Credentials'] = 'true';
    headers['Vary'] = 'Origin';
  }
  return headers;
}

export function jsonResponse(
  data: unknown,
  status: number,
  request: Request,
  env: WorkerEnv,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...corsHeaders(request, env),
      ...extraHeaders,
    },
  });
}

export function kvMissingResponse(request: Request, env: WorkerEnv): Response {
  return jsonResponse(
    { ok: false, error: 'KV_STORE is not bound in Cloudflare Settings > Bindings' },
    500,
    request,
    env
  );
}

export function parseCookies(cookieHeader: string | null): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      cookies[k] = v;
    }
  }
  return cookies;
}

function base64UrlEncode(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str: string): Uint8Array<ArrayBuffer> {
  const pad = '='.repeat((4 - (str.length % 4)) % 4);
  const b64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const bytes = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export async function hashOtpCode(email: string, otp: string): Promise<string> {
  const input = new TextEncoder().encode(`${email.trim().toLowerCase()}:${otp.trim()}`);
  const digest = await crypto.subtle.digest('SHA-256', input);
  return base64UrlEncode(digest);
}

async function getHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function signJwt(
  payload: Record<string, unknown>,
  secret: string,
  ttlSeconds = 60 * 60 * 24 * 7
): Promise<string> {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const body = { ...payload, iat: now, exp: now + ttlSeconds };
  const encHeader = base64UrlEncode(new TextEncoder().encode(JSON.stringify(header)));
  const encBody = base64UrlEncode(new TextEncoder().encode(JSON.stringify(body)));
  const unsigned = `${encHeader}.${encBody}`;
  const key = await getHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(unsigned));
  return `${unsigned}.${base64UrlEncode(sig)}`;
}

export async function verifyJwt(
  token: string | undefined,
  secret: string
): Promise<Record<string, unknown> | null> {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [encHeader, encBody, encSig] = parts;
  try {
    const unsigned = `${encHeader}.${encBody}`;
    const key = await getHmacKey(secret);
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlDecode(encSig),
      new TextEncoder().encode(unsigned)
    );
    if (!valid) return null;
    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(encBody))) as Record<
      string,
      unknown
    >;
    if (typeof payload.exp === 'number' && payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export interface EmailSendResult {
  ok: boolean;
  status: number;
  deliveryMode?: 'resend';
  error?: string;
  envKeys?: string[];
}

/**
 * Sends a 6-digit OTP email via Resend API.
 * Never falls back to "console-preview" when env.KV_STORE is bound.
 * Returns HTTP 500 if RESEND_API_KEY is missing, and HTTP 502 with Resend's error if !res.ok.
 */
export async function sendOtpEmailViaResend(
  env: WorkerEnv,
  email: string,
  otp: string,
  fetchImpl: typeof fetch = fetch
): Promise<EmailSendResult> {
  const apiKey = readEnvString(env, 'RESEND_API_KEY');
  if (!apiKey) {
    return {
      ok: false,
      status: 500,
      error: 'RESEND_API_KEY is not configured in runtime env.',
      envKeys: Object.keys(env || {}),
    };
  }

  const fromAddress = resolveEffectiveEmailFrom(env);
  const departmentName = escapeHtml(
    readEnvString(env, 'UNIVERSITY_NAME_EN') || 'Mathematics & Applications'
  );

  const res = await fetchImpl('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [email],
      subject: `Your Verification Code: ${otp}`,
      html: `
        <div style="font-family: sans-serif; max-width: 460px; margin: 0 auto; padding: 24px;">
          <h2 style="margin: 0 0 12px; color: #0f172a;">${departmentName}</h2>
          <p style="color: #475569; font-size: 14px;">Use this one-time verification code to sign in to EulerLab. It expires in 10 minutes.</p>
          <div style="margin: 24px 0; padding: 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; text-align: center; font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #0f172a;">
            ${escapeHtml(otp)}
          </div>
          <p style="color: #94a3b8; font-size: 12px;">Text-only academic privacy policy active. If you did not request this code, ignore this email.</p>
        </div>
      `,
    }),
  });

  if (!res.ok) {
    const resendError = (await res.text()) || `Resend returned status ${res.status}`;
    return {
      ok: false,
      status: 502,
      error: resendError,
    };
  }

  return {
    ok: true,
    status: 200,
    deliveryMode: 'resend',
  };
}

/**
 * Generates a 6-digit OTP, stores its SHA-256 hash in env.KV_STORE (10-min TTL), and sends via Resend.
 * Never falls back to "console-preview" when env.KV_STORE is bound.
 */
export async function issueAndSendOtp(
  env: WorkerEnv,
  email: string,
  phone: string,
  fetchImpl: typeof fetch = fetch
): Promise<EmailSendResult> {
  if (!env.KV_STORE) {
    return {
      ok: false,
      status: 500,
      error: 'KV_STORE is not bound in Cloudflare Settings > Bindings',
    };
  }

  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  const otp = String(100000 + (arr[0] % 900000));
  const otpHash = await hashOtpCode(email, otp);

  await env.KV_STORE.put(`otp:${email}`, JSON.stringify({ otpHash, phone }), {
    expirationTtl: 600,
  });

  const emailResult = await sendOtpEmailViaResend(env, email, otp, fetchImpl);
  if (!emailResult.ok) {
    await env.KV_STORE.delete(`otp:${email}`);
    return emailResult;
  }

  return emailResult;
}

export async function verifyHashedOtpInKv(
  kv: KVNamespaceBinding,
  email: string,
  code: string
): Promise<{ valid: boolean; phone: string; error?: string }> {
  const storedRaw = await kv.get(`otp:${email}`);
  if (!storedRaw) {
    return { valid: false, phone: '', error: 'Verification code expired or not found.' };
  }
  const stored = JSON.parse(storedRaw) as { otpHash?: string; phone?: string };
  const expectedHash = await hashOtpCode(email, code);
  if (stored.otpHash !== expectedHash) {
    return { valid: false, phone: '', error: 'Incorrect verification code.' };
  }
  await kv.delete(`otp:${email}`);
  return { valid: true, phone: stored.phone || '' };
}

export async function checkRateLimit(
  kv: KVNamespaceBinding,
  key: string,
  limit = 30,
  windowSec = 60
): Promise<boolean> {
  const bucket = `rl:${key}:${Math.floor(Date.now() / (windowSec * 1000))}`;
  const current = Number((await kv.get(bucket)) || '0');
  if (current >= limit) return false;
  await kv.put(bucket, String(current + 1), { expirationTtl: windowSec + 5 });
  return true;
}

export async function getOrReconcileKvQuota(
  kv: KVNamespaceBinding,
  env: WorkerEnv,
  userId: string
): Promise<KVQuotaRecord> {
  const ym = currentYearMonth();
  const msgLimit = Number(readEnvString(env, 'MONTHLY_MESSAGE_LIMIT') || 300);
  const tokLimit = Number(readEnvString(env, 'MONTHLY_TOKEN_LIMIT') || 250000);
  const key = `quota:${userId}`;
  const raw = await kv.get(key);

  if (!raw) {
    const fresh: KVQuotaRecord = {
      userId,
      periodYm: ym,
      messagesSent: 0,
      tokensUsed: 0,
      monthlyMessageLimit: msgLimit,
      monthlyTokenLimit: tokLimit,
      updatedAt: new Date().toISOString(),
    };
    await kv.put(key, JSON.stringify(fresh));
    return fresh;
  }

  const parsed = JSON.parse(raw) as KVQuotaRecord;
  if (parsed.periodYm !== ym) {
    const reset: KVQuotaRecord = {
      ...parsed,
      periodYm: ym,
      messagesSent: 0,
      tokensUsed: 0,
      updatedAt: new Date().toISOString(),
    };
    await kv.put(key, JSON.stringify(reset));
    return reset;
  }
  return parsed;
}

export async function incrementKvQuota(
  kv: KVNamespaceBinding,
  env: WorkerEnv,
  userId: string,
  deltaMessages: number,
  deltaTokens: number
): Promise<KVQuotaRecord> {
  const current = await getOrReconcileKvQuota(kv, env, userId);
  const updated: KVQuotaRecord = {
    ...current,
    messagesSent: current.messagesSent + deltaMessages,
    tokensUsed: current.tokensUsed + deltaTokens,
    updatedAt: new Date().toISOString(),
  };
  await kv.put(`quota:${userId}`, JSON.stringify(updated));
  return updated;
}

export async function upsertKvUser(
  kv: KVNamespaceBinding,
  email: string,
  phone: string
): Promise<KVUserRecord> {
  const normalized = email.trim().toLowerCase();
  const now = new Date().toISOString();
  const existingId = await kv.get(`user_email:${normalized}`);

  if (existingId) {
    const rawUser = await kv.get(`user:${existingId}`);
    if (rawUser) {
      const user = JSON.parse(rawUser) as KVUserRecord;
      user.lastLoginAt = now;
      if (phone.trim()) user.phone = phone.trim();
      await kv.put(`user:${user.id}`, JSON.stringify(user));
      return user;
    }
  }

  const user: KVUserRecord = {
    id: crypto.randomUUID(),
    email: normalized,
    phone: phone.trim(),
    displayName: normalized.split('@')[0],
    preferredLang: 'fa',
    preferredTheme: 'light',
    createdAt: now,
    lastLoginAt: now,
  };
  await kv.put(`user:${user.id}`, JSON.stringify(user));
  await kv.put(`user_email:${normalized}`, user.id);
  return user;
}

export async function callLlmStream(
  env: WorkerEnv,
  modelId: string,
  messages: Array<{ role: string; content: string }>,
  fetchImpl: typeof fetch = fetch
): Promise<Response> {
  const baseUrl = readEnvString(env, 'LLM_BASE_URL');
  const apiKey = readEnvString(env, 'LLM_API_KEY');
  if (!baseUrl || !apiKey) {
    throw new Error('LLM_BASE_URL or LLM_API_KEY is not configured in Cloudflare Settings.');
  }

  const endpoint = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const resolvedModel = readEnvString(env, 'LLM_DEFAULT_MODEL') || modelId.trim() || 'gpt-4o-mini';

  const systemMessages = messages.filter((m) => m.role === 'system').slice(0, 1);
  const nonSystemMessages = messages
    .filter((m) => m.role !== 'system')
    .slice(-MAX_CHAT_HISTORY_MESSAGES);
  const boundedMessages = [...systemMessages, ...nonSystemMessages];

  return fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: resolvedModel,
      messages: boundedMessages,
      max_tokens: MAX_COMPLETION_TOKENS,
      stream: true,
    }),
  });
}
