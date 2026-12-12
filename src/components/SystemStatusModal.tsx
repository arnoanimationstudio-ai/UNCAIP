import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck, X } from 'lucide-react';
import { UNIVERSITY_BRANDING } from '../config/branding';
import { Dictionary, Lang } from '../i18n/dictionary';

interface HealthStatus {
  ok: boolean;
  runtime: string;
  hasKV: boolean;
  hasResendKey: boolean;
  hasJwtSecret: boolean;
  hasLlmBaseUrl: boolean;
  hasLlmApiKey: boolean;
  effectiveEmailFrom: string;
  defaultModel: string;
}

interface SystemStatusModalProps {
  open: boolean;
  dict: Dictionary;
  lang: Lang;
  onClose: () => void;
}

export function SystemStatusModal({ open, dict, lang, onClose }: SystemStatusModalProps) {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/health');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as HealthStatus;
      setHealth(data);
    } catch {
      setError(dict.systemStatus.fetchError);
    } finally {
      setLoading(false);
    }
  }, [dict.systemStatus.fetchError]);

  useEffect(() => {
    if (open) {
      void fetchHealth();
    }
  }, [open, fetchHealth]);

  if (!open) return null;

  const llmReady = Boolean(health?.hasLlmBaseUrl && health?.hasLlmApiKey);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label={dict.systemStatus.modalTitle}
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div
        className="relative z-10 w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
      >
        <div
          className="flex items-start justify-between gap-4 px-6 py-5 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <h2 className="text-lg font-semibold">{dict.systemStatus.modalTitle}</h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              {dict.systemStatus.modalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.common.close}
            className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 shrink-0"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between gap-3 text-xs" style={{ color: 'var(--text-muted)' }}>
            <span>
              {UNIVERSITY_BRANDING.appName} ·{' '}
              {lang === 'fa' ? UNIVERSITY_BRANDING.departmentFa : UNIVERSITY_BRANDING.departmentEn}
            </span>
            <span className="font-mono tabular-nums">v{UNIVERSITY_BRANDING.version}</span>
          </div>

          {error && (
            <div
              role="alert"
              className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs"
            >
              {error}
            </div>
          )}

          {loading && !health ? (
            <p className="text-sm py-4" style={{ color: 'var(--text-muted)' }}>
              {dict.systemStatus.loading}
            </p>
          ) : (
            <dl
              className="divide-y rounded-xl border"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <div className="flex items-center justify-between gap-4 px-4 py-3 text-xs">
                <dt style={{ color: 'var(--text-secondary)' }}>{dict.systemStatus.runtimeLabel}</dt>
                <dd className="font-mono font-medium">{health?.runtime || 'workerd'}</dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3 text-xs">
                <dt style={{ color: 'var(--text-secondary)' }}>{dict.systemStatus.kvLabel}</dt>
                <dd
                  className="font-medium"
                  style={{ color: health?.hasKV ? '#16a34a' : '#dc2626' }}
                >
                  {health?.hasKV ? dict.systemStatus.kvActive : dict.systemStatus.kvMissing}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3 text-xs">
                <dt style={{ color: 'var(--text-secondary)' }}>{dict.systemStatus.emailLabel}</dt>
                <dd
                  className="font-medium"
                  style={{ color: health?.hasResendKey ? '#16a34a' : '#dc2626' }}
                >
                  {health?.hasResendKey
                    ? dict.systemStatus.resendReady
                    : dict.systemStatus.resendMissing}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3 text-xs">
                <dt style={{ color: 'var(--text-secondary)' }}>{dict.systemStatus.llmLabel}</dt>
                <dd
                  className="font-medium"
                  style={{ color: llmReady ? '#16a34a' : '#dc2626' }}
                >
                  {llmReady ? dict.systemStatus.statusOnline : dict.systemStatus.statusMissing}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3 text-xs">
                <dt style={{ color: 'var(--text-secondary)' }}>{dict.systemStatus.defaultModelLabel}</dt>
                <dd className="font-mono truncate max-w-[220px]" dir="ltr">
                  {health?.defaultModel || '—'}
                </dd>
              </div>
            </dl>
          )}

          <div
            className="flex items-start gap-2.5 p-3.5 rounded-xl border text-xs leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
            <p>{dict.systemStatus.privacyNote}</p>
          </div>
        </div>

        <div
          className="flex items-center justify-between gap-3 px-6 py-4 border-t"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <button
            type="button"
            onClick={() => void fetchHealth()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-medium disabled:opacity-50"
            style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{dict.systemStatus.refresh}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
          >
            {dict.common.close}
          </button>
        </div>
      </div>
    </div>
  );
}
