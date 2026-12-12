import { X } from 'lucide-react';
import { Dictionary, Lang } from '../i18n/dictionary';

export interface AnnouncementItem {
  id: string;
  titleEn: string;
  titleFa: string;
  bodyEn: string;
  bodyFa: string;
  category: 'academic' | 'model_update' | 'system';
  publishedAt: string;
}

interface AnnouncementsDrawerProps {
  open: boolean;
  dict: Dictionary;
  lang: Lang;
  announcements: AnnouncementItem[];
  onClose: () => void;
}

export function AnnouncementsDrawer({
  open,
  dict,
  lang,
  announcements,
  onClose,
}: AnnouncementsDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45" role="dialog" aria-modal="true" aria-label={dict.announcements.title}>
      <div className="flex-1" onClick={onClose} aria-hidden="true" />
      <div
        className="w-full max-w-md h-full flex flex-col border-s shadow-2xl"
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
            <h2 className="text-lg font-semibold">{dict.announcements.title}</h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
              {dict.announcements.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.common.close}
            className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5"
            style={{ color: 'var(--text-secondary)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto divide-y px-6" style={{ borderColor: 'var(--border-subtle)' }}>
          {announcements.length === 0 ? (
            <p className="py-10 text-sm text-center" style={{ color: 'var(--text-muted)' }}>
              {dict.announcements.empty}
            </p>
          ) : (
            announcements.map((item) => (
              <article key={item.id} className="py-5 space-y-2">
                <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                  <span style={{ color: 'var(--accent)' }}>
                    {dict.announcements.categories[item.category]}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{item.publishedAt.slice(0, 10)}</span>
                </div>
                <h3 className="text-sm font-semibold leading-snug">
                  {lang === 'fa' ? item.titleFa : item.titleEn}
                </h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {lang === 'fa' ? item.bodyFa : item.bodyEn}
                </p>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
