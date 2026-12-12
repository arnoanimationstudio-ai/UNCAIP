import katex from 'katex';
import { Marked } from 'marked';
import hljs from 'highlight.js';
import DOMPurify from 'dompurify';

interface MathSegment {
  placeholder: string;
  tex: string;
  displayMode: boolean;
}

/**
 * Extracts $$...$$, \[...\], $...$, and \(...\) math expressions,
 * renders Markdown with syntax-highlighted code blocks, injects KaTeX HTML,
 * and sanitizes output against XSS.
 */
export function renderMathMarkdown(rawMarkdown: string): string {
  const input = rawMarkdown || '';
  const mathSegments: MathSegment[] = [];
  let tokenIndex = 0;

  const pushSegment = (tex: string, displayMode: boolean): string => {
    const placeholder = `@@EULER_MATH_${tokenIndex++}@@`;
    mathSegments.push({ placeholder, tex: tex.trim(), displayMode });
    return displayMode ? `\n\n${placeholder}\n\n` : placeholder;
  };

  // Preserve fenced and inline code blocks before extracting math delimiters
  const codePlaceholders: Array<{ key: string; raw: string }> = [];
  let protectedText = input.replace(/```[\s\S]*?```|`[^`\n]+`/g, (match) => {
    const key = `@@EULER_CODE_${codePlaceholders.length}@@`;
    codePlaceholders.push({ key, raw: match });
    return key;
  });

  // 1. Display math: $$...$$ and \[...\]
  protectedText = protectedText.replace(/\$\$([\s\S]+?)\$\$/g, (_m, tex: string) =>
    pushSegment(tex, true)
  );
  protectedText = protectedText.replace(/\\\[([\s\S]+?)\\\]/g, (_m, tex: string) =>
    pushSegment(tex, true)
  );

  // 2. Inline math: \(...\) and $...$ (avoid matching currency like $50 or empty $$)
  protectedText = protectedText.replace(/\\\(([\s\S]+?)\\\)/g, (_m, tex: string) =>
    pushSegment(tex, false)
  );
  protectedText = protectedText.replace(
    /(^|[^\\$])\$(?!\s)([^\n$]+?)(?<!\s)\$(?!\d)/g,
    (_m, prefix: string, tex: string) => `${prefix}${pushSegment(tex, false)}`
  );

  // Restore code blocks
  for (const cp of codePlaceholders) {
    protectedText = protectedText.replace(cp.key, () => cp.raw);
  }

  const marked = new Marked({
    gfm: true,
    breaks: true,
    renderer: {
      code({ text, lang }: { text: string; lang?: string }) {
        const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext';
        const highlighted = hljs.highlight(text, { language }).value;
        const label = lang ? lang.toUpperCase() : 'CODE';
        return `<div class="euler-code-block"><div class="euler-code-header"><span>${label}</span></div><pre><code class="hljs language-${language}">${highlighted}</code></pre></div>`;
      },
    },
  });

  let html = marked.parse(protectedText) as string;

  // Sanitize markdown HTML first (before injecting KaTeX MathML/SVG spans)
  if (typeof window !== 'undefined' && typeof DOMPurify.sanitize === 'function') {
    html = DOMPurify.sanitize(html, {
      ADD_TAGS: ['div', 'span', 'pre', 'code'],
      ADD_ATTR: ['class'],
    });
  }

  // Render and re-insert KaTeX math segments
  for (const seg of mathSegments) {
    let rendered = '';
    try {
      rendered = katex.renderToString(seg.tex, {
        displayMode: seg.displayMode,
        throwOnError: false,
        strict: false,
        output: 'htmlAndMathml',
      });
    } catch {
      rendered = `<code>${seg.tex.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code>`;
    }
    const wrapped = seg.displayMode
      ? `<div class="euler-math-display" dir="ltr">${rendered}</div>`
      : `<span class="euler-math-inline" dir="ltr">${rendered}</span>`;
    html = html.replace(seg.placeholder, () => wrapped);
  }

  return html;
}
