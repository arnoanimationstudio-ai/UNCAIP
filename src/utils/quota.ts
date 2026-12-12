export interface UsageQuota {
  userId: string;
  periodYm: string;
  messagesSent: number;
  tokensUsed: number;
  monthlyMessageLimit: number;
  monthlyTokenLimit: number;
  updatedAt: string;
}

export function getCurrentYearMonth(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getNextResetDateIso(date: Date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const next = new Date(Date.UTC(year, month + 1, 1, 0, 0, 0));
  return next.toISOString().slice(0, 10);
}

export function estimateTokenCount(text: string): number {
  const trimmed = (text || '').trim();
  if (!trimmed) return 0;
  return Math.max(1, Math.ceil(trimmed.length / 4));
}

export function reconcileMonthlyQuota(
  quota: UsageQuota,
  now: Date = new Date()
): UsageQuota {
  const currentYm = getCurrentYearMonth(now);
  if (quota.periodYm !== currentYm) {
    return {
      ...quota,
      periodYm: currentYm,
      messagesSent: 0,
      tokensUsed: 0,
      updatedAt: now.toISOString(),
    };
  }
  return quota;
}

export function isQuotaExceeded(quota: UsageQuota): boolean {
  return (
    quota.messagesSent >= quota.monthlyMessageLimit ||
    quota.tokensUsed >= quota.monthlyTokenLimit
  );
}

export function computeUsagePercentages(quota: UsageQuota): {
  messagePct: number;
  tokenPct: number;
  remainingMessages: number;
  remainingTokens: number;
} {
  const msgLimit = Math.max(1, quota.monthlyMessageLimit);
  const tokLimit = Math.max(1, quota.monthlyTokenLimit);
  return {
    messagePct: Math.min(100, Math.round((quota.messagesSent / msgLimit) * 100)),
    tokenPct: Math.min(100, Math.round((quota.tokensUsed / tokLimit) * 100)),
    remainingMessages: Math.max(0, quota.monthlyMessageLimit - quota.messagesSent),
    remainingTokens: Math.max(0, quota.monthlyTokenLimit - quota.tokensUsed),
  };
}
