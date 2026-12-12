# Cloudflare Deployment Guide — EulerLab Math Research Assistant

Complete guide to deploy **EulerLab** (`university-ai-mathmatics`) on **Cloudflare Workers** with Static Assets and optional **Cloudflare KV** prompt caching.

---

## 1. Prerequisites

- Node.js 20+ and `npm`
- A Cloudflare account with Workers enabled
- An OpenAI-compatible LLM API endpoint & key (`LLM_BASE_URL`, `LLM_API_KEY`, `LLM_DEFAULT_MODEL`)

---

## 2. Optional: Provision Cloudflare KV (Shared Prompt Cache)

If you want shared prompt caching across visitors, create a KV namespace and bind it as `KV_STORE` in **Cloudflare Dashboard > Workers & Pages > Settings > Bindings** (or add its `id` to `wrangler.toml`):

```bash
npx wrangler kv namespace create KV_STORE
```

If `KV_STORE` is not bound, `/api/chat` and `/api/health` continue to work normally and gracefully skip caching.

---

## 3. Configure Secrets (`LLM_BASE_URL`, `LLM_API_KEY`, `LLM_DEFAULT_MODEL`)

Set these in the Cloudflare Dashboard or via Wrangler CLI:

```bash
npx wrangler secret put LLM_BASE_URL
npx wrangler secret put LLM_API_KEY
npx wrangler secret put LLM_DEFAULT_MODEL
```

`wrangler.toml` includes `keep_vars = true` so deployments never clear Dashboard variables.

---

## 4. Build & Deploy

```bash
npm run build
npx wrangler deploy
```

---

## 5. Post-Deployment Verification

- Visit `/api/health` and verify `{ "ok": true, "runtime": "workerd" }`.
- Open the site root and confirm the Persian RTL AI Chat workspace loads directly with zero login prompt.
- Click **"درباره سامانه / وضعیت سرویس"** in the header to verify live service status.
