import { FormEvent, useState } from 'react';
import { Dictionary } from '../i18n/dictionary';

export interface TicketItem {
  id: string;
  subject: string;
  category: 'proof_bug' | 'account' | 'feature_request' | 'academic_feedback';
  description: string;
  status: 'open' | 'in_review' | 'resolved';
  adminReply: string;
  createdAt: string;
}

interface TicketsPanelProps {
  dict: Dictionary;
  tickets: TicketItem[];
  onCreateTicket: (payload: {
    subject: string;
    category: TicketItem['category'];
    description: string;
  }) => Promise<void>;
}

export function TicketsPanel({ dict, tickets, onCreateTicket }: TicketsPanelProps) {
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<TicketItem['category']>('academic_feedback');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!subject.trim() || !description.trim()) {
      setError('Subject and description are required.');
      return;
    }
    setSubmitting(true);
    try {
      await onCreateTicket({
        subject: subject.trim(),
        category,
        description: description.trim(),
      });
      setSubject('');
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 lg:p-10 space-y-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{dict.tickets.title}</h2>
        <p className="text-sm mt-1.5" style={{ color: 'var(--text-secondary)' }}>
          {dict.tickets.subtitle}
        </p>
      </div>

      {/* New Ticket Form */}
      <form
        onSubmit={handleSubmit}
        className="p-6 rounded-2xl border space-y-4"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
      >
        <h3 className="text-base font-semibold">{dict.tickets.newTicketHeading}</h3>

        {error && (
          <div role="alert" className="text-xs px-3 py-2 rounded-lg bg-red-500/10 text-red-500 border border-red-500/30">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="ticket-subject" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              {dict.tickets.subjectLabel}
            </label>
            <input
              id="ticket-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={dict.tickets.subjectPlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div>
            <label htmlFor="ticket-category" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              {dict.tickets.categoryLabel}
            </label>
            <select
              id="ticket-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as TicketItem['category'])}
              className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <option value="academic_feedback">{dict.tickets.categories.academic_feedback}</option>
              <option value="proof_bug">{dict.tickets.categories.proof_bug}</option>
              <option value="feature_request">{dict.tickets.categories.feature_request}</option>
              <option value="account">{dict.tickets.categories.account}</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="ticket-description" className="block text-xs font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
            {dict.tickets.descriptionLabel}
          </label>
          <textarea
            id="ticket-description"
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={dict.tickets.descriptionPlaceholder}
            className="w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 resize-y"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl text-sm font-medium transition-opacity disabled:opacity-60"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-fg)' }}
          >
            {submitting ? dict.tickets.submitting : dict.tickets.submitButton}
          </button>
        </div>
      </form>

      {/* Submitted Ticket List */}
      <section className="space-y-3">
        <h3 className="text-base font-semibold">{dict.tickets.historyHeading}</h3>

        {tickets.length === 0 ? (
          <p className="text-sm py-6" style={{ color: 'var(--text-muted)' }}>
            {dict.tickets.emptyState}
          </p>
        ) : (
          <div className="divide-y rounded-2xl border overflow-hidden" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
            {tickets.map((t) => (
              <article key={t.id} className="p-5 space-y-2" style={{ borderColor: 'var(--border-subtle)' }}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="font-semibold text-base">{t.subject}</h4>
                  <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                    <span>{dict.tickets.categories[t.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span style={{ color: t.status === 'resolved' ? '#16a34a' : 'var(--accent)' }}>
                      {dict.tickets.statusLabels[t.status]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{t.createdAt.slice(0, 10)}</span>
                  </div>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {t.description}
                </p>
                {t.adminReply && (
                  <div
                    className="mt-2 pt-2 border-t text-xs leading-relaxed"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
                  >
                    <strong style={{ color: 'var(--text-primary)' }}>{dict.tickets.adminReplyLabel}: </strong>
                    {t.adminReply}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
