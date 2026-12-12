import test from 'node:test';
import assert from 'node:assert/strict';
import { renderMathMarkdown } from './mathRender';

test('renderMathMarkdown renders inline and display LaTeX with KaTeX', () => {
  const md = 'Let $x \\in \\mathbb{R}$. Then:\n\n$$\\int_0^1 x^2\\,dx = \\frac{1}{3}$$';
  const html = renderMathMarkdown(md);
  assert.ok(html.includes('katex'), 'Expected KaTeX output');
  assert.ok(html.includes('euler-math-inline'), 'Expected inline math wrapper');
  assert.ok(html.includes('euler-math-display'), 'Expected display math wrapper');
});

test('renderMathMarkdown preserves fenced code blocks without mangling dollar signs', () => {
  const md = '```python\nx = "$not_math$"\nprint(x)\n```';
  const html = renderMathMarkdown(md);
  assert.ok(html.includes('euler-code-block'));
  assert.ok(html.includes('$not_math$'));
});
