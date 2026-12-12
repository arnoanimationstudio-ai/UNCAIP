import { Dictionary } from '../i18n/dictionary';
import {
  computeUsagePercentages,
  getNextResetDateIso,
  UsageQuota,
} from '../utils/quota';

interface UsagePanelProps {
  dict: Dictionary;
  quota: UsageQuota | null;
}

export function UsagePanel({ dict, quota }: UsagePanelProps) {
  if (!quota) {
    return (
      <div className="max-w-3xl mx-auto p-6 lg:p-10">
        <div
          className="h-40 rounded-2xl border animate-pulse"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        />
      </div>
    );
  }

  const stats = computeUsagePercentages(quota);
  const nextReset = getNextResetDateIso();

  return (
    <div className="max-w-3xl mx-auto p-6 lg:p-10 space-y-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{dict.usage.title}</h2>
        <p className="text-sm mt-1.5" style={{ color: 'var(--text-secondary)' }}>
          {dict.usage.subtitle}
        </p>
      </div>

      {/* Period Metadata Row (Unboxed Typographic Separators) */}
      <div
        className="flex flex-wrap items-center gap-3 text-xs pb-4 border-b"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
      >
        <span>
          {dict.usage.billingPeriod}: <strong className="font-mono tabular-nums">{quota.periodYm}</strong>
        </span>
        <span aria-hidden="true">·</span>
        <span>
          {dict.usage.nextReset}: <strong className="font-mono tabular-nums">{nextReset}</strong>
        </span>
      </div>

      {/* Progress Bars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          className="p-6 rounded-2xl border space-y-4"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
              {dict.usage.messagesSent}
            </span>
            <span className="text-2xl font-semibold font-mono tabular-nums">
              {quota.messagesSent} / {quota.monthlyMessageLimit}
            </span>
          </div>

          <div
            className="w-full h-2.5 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--accent-soft)' }}
            role="progressbar"
            aria-valuenow={stats.messagePct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${stats.messagePct}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>

          <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
            <span>{dict.usage.remainingMessages}</span>
            <span className="font-mono tabular-nums">{stats.remainingMessages}</span>
          </div>
        </div>

        <div
          className="p-6 rounded-2xl border space-y-4"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
              {dict.usage.tokensUsed}
            </span>
            <span className="text-2xl font-semibold font-mono tabular-nums">
              {quota.tokensUsed.toLocaleString()}
            </span>
          </div>

          <div
            className="w-full h-2.5 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--accent-soft)' }}
            role="progressbar"
            aria-valuenow={stats.tokenPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${stats.tokenPct}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>

          <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-muted)' }}>
            <span>{dict.usage.remainingTokens}</span>
            <span className="font-mono tabular-nums">
              {stats.remainingTokens.toLocaleString()} / {quota.monthlyTokenLimit.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Governance Notes */}
      <div
        className="pt-4 border-t text-xs space-y-1.5"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
      >
        <p>{dict.usage.autoResetNote}</p>
        <p>{dict.usage.privacyNote}</p>
      </div>
    </div>
  );
}
