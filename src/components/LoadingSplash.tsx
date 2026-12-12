import { UNIVERSITY_BRANDING } from '../config/branding';
import { Dictionary } from '../i18n/dictionary';

interface LoadingSplashProps {
  dict: Dictionary;
  lang: 'en' | 'fa';
}

export function LoadingSplash({ dict, lang }: LoadingSplashProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
      role="status"
      aria-live="polite"
    >
      <div className="relative w-28 h-28 flex items-center justify-center mb-6">
        <svg
          viewBox="0 0 120 120"
          className="w-28 h-28 animate-euler-orbit"
          aria-hidden="true"
        >
          <circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            stroke="var(--border-subtle)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <polygon
            points="60,12 106,38 106,82 60,108 14,82 14,38"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.8"
          />
          <polygon
            points="60,24 92,78 28,78"
            fill="none"
            stroke="var(--text-muted)"
            strokeWidth="1.2"
          />
          <circle cx="60" cy="12" r="3" fill="var(--accent)" />
          <circle cx="106" cy="82" r="3" fill="var(--accent)" />
          <circle cx="14" cy="82" r="3" fill="var(--accent)" />
        </svg>
        <span
          className="absolute text-xl font-semibold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          ∑
        </span>
      </div>

      <h1 className="text-xl font-semibold tracking-tight mb-1.5">
        {dict.loadingTitle}
      </h1>
      <p className="text-sm text-center max-w-sm" style={{ color: 'var(--text-secondary)' }}>
        {lang === 'fa' ? UNIVERSITY_BRANDING.departmentFa : UNIVERSITY_BRANDING.departmentEn}
      </p>
      <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
        {dict.loadingSubtitle}
      </p>
    </div>
  );
}
