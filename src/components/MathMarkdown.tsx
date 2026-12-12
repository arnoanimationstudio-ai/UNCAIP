import { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { renderMathMarkdown } from '../utils/mathRender';

interface MathMarkdownProps {
  content: string;
  copyLabel: string;
  copiedLabel: string;
  showCopy?: boolean;
}

export function MathMarkdown({
  content,
  copyLabel,
  copiedLabel,
  showCopy = true,
}: MathMarkdownProps) {
  const [copied, setCopied] = useState(false);

  const renderedHtml = useMemo(() => renderMathMarkdown(content), [content]);
  const contentDir = useMemo<'ltr' | 'rtl'>(() => {
    const hasPersianOrArabic = /[\u0600-\u06FF]/.test(content);
    return hasPersianOrArabic ? 'rtl' : 'ltr';
  }, [content]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  return (
    <div className="group relative">
      <div
        dir={contentDir}
        className={`euler-prose ${contentDir === 'ltr' ? 'text-left' : 'text-right'}`}
        dangerouslySetInnerHTML={{ __html: renderedHtml }}
      />
      {showCopy && content.trim().length > 0 && (
        <div className="mt-2 flex items-center justify-end">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 text-xs px-2 py-1 rounded-md transition-colors hover:opacity-90"
            style={{ color: 'var(--text-muted)' }}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? copiedLabel : copyLabel}</span>
          </button>
        </div>
      )}
    </div>
  );
}
