import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path';

const rootDir = process.cwd();
const viteBin = path.join(rootDir, 'node_modules', '.bin', 'vite');
const wranglerBin = path.join(rootDir, 'node_modules', '.bin', 'wrangler');

const buildResult = spawnSync(viteBin, ['build'], {
  cwd: rootDir,
  stdio: 'inherit',
});

if (buildResult.status !== 0) {
  process.exit(buildResult.status ?? 1);
}

const varArgs = [];
const passthroughKeys = [
  'RESEND_API_KEY',
  'EMAIL_FROM',
  'JWT_SECRET',
  'LLM_BASE_URL',
  'LLM_API_KEY',
  'LLM_DEFAULT_MODEL',
];

for (const key of passthroughKeys) {
  const val = process.env[key]?.trim();
  if (val) {
    varArgs.push('--var', `${key}:${val}`);
  }
}

// Provide an ephemeral local dev JWT signing secret if JWT_SECRET is unset in preview
if (!process.env.JWT_SECRET?.trim()) {
  varArgs.push('--var', `JWT_SECRET:${crypto.randomBytes(32).toString('hex')}`);
}

// In AI Studio local preview, bridge GEMINI_API_KEY to Gemini's OpenAI-compatible endpoint if LLM_* is unset
const geminiKey = process.env.GEMINI_API_KEY?.trim();
if (geminiKey && !process.env.LLM_API_KEY?.trim()) {
  if (!process.env.LLM_BASE_URL?.trim()) {
    varArgs.push('--var', 'LLM_BASE_URL:https://generativelanguage.googleapis.com/v1beta/openai');
  }
  varArgs.push('--var', `LLM_API_KEY:${geminiKey}`);
  if (!process.env.LLM_DEFAULT_MODEL?.trim()) {
    varArgs.push('--var', 'LLM_DEFAULT_MODEL:gemini-2.5-flash');
  }
}

const extraArgs = process.argv.slice(2);
const child = spawn(wranglerBin, ['dev', ...varArgs, ...extraArgs], {
  cwd: rootDir,
  stdio: 'inherit',
});

const forwardSignal = (sig) => {
  if (!child.killed) {
    child.kill(sig);
  }
};

process.on('SIGINT', () => forwardSignal('SIGINT'));
process.on('SIGTERM', () => forwardSignal('SIGTERM'));

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
