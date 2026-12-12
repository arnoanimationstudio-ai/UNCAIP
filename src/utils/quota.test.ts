import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeUsagePercentages,
  estimateTokenCount,
  getCurrentYearMonth,
  isQuotaExceeded,
  reconcileMonthlyQuota,
  UsageQuota,
} from './quota';

test('estimateTokenCount approximates tokens safely', () => {
  assert.equal(estimateTokenCount(''), 0);
  assert.equal(estimateTokenCount('hi'), 1);
  assert.equal(estimateTokenCount('12345678'), 2);
});

test('reconcileMonthlyQuota resets counters on new calendar month', () => {
  const oldQuota: UsageQuota = {
    userId: 'u1',
    periodYm: '2026-11',
    messagesSent: 142,
    tokensUsed: 98400,
    monthlyMessageLimit: 300,
    monthlyTokenLimit: 250000,
    updatedAt: '2026-11-28T00:00:00Z',
  };
  const decDate = new Date('2026-12-01T00:05:00Z');
  const reset = reconcileMonthlyQuota(oldQuota, decDate);
  assert.equal(reset.periodYm, getCurrentYearMonth(decDate));
  assert.equal(reset.messagesSent, 0);
  assert.equal(reset.tokensUsed, 0);
});

test('isQuotaExceeded triggers when message or token budget is exhausted', () => {
  const base: UsageQuota = {
    userId: 'u1',
    periodYm: '2026-12',
    messagesSent: 100,
    tokensUsed: 50000,
    monthlyMessageLimit: 300,
    monthlyTokenLimit: 250000,
    updatedAt: '2026-12-05T00:00:00Z',
  };
  assert.equal(isQuotaExceeded(base), false);
  assert.equal(isQuotaExceeded({ ...base, messagesSent: 300 }), true);
  assert.equal(isQuotaExceeded({ ...base, tokensUsed: 250000 }), true);
});

test('computeUsagePercentages clamps at 100% and computes remaining', () => {
  const pct = computeUsagePercentages({
    userId: 'u1',
    periodYm: '2026-12',
    messagesSent: 150,
    tokensUsed: 125000,
    monthlyMessageLimit: 300,
    monthlyTokenLimit: 250000,
    updatedAt: '2026-12-05T00:00:00Z',
  });
  assert.equal(pct.messagePct, 50);
  assert.equal(pct.tokenPct, 50);
  assert.equal(pct.remainingMessages, 150);
  assert.equal(pct.remainingTokens, 125000);
});
