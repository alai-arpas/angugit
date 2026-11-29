import { Marked, Renderer } from 'marked';
import { resolveMarkdownHref } from './markdown-link.resolver';

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function createStudyMarkdownParser(
  highlightBlock: (code: string, lang?: string) => string
): Marked {
  const renderer = new Renderer();

  renderer.code = ({ text, lang }) => {
    const highlighted = highlightBlock(text, lang);
    const safeLang = escapeAttr(lang ?? 'text');
    return `<pre class="study-code-block" data-lang="${safeLang}"><code class="hljs">${highlighted}</code></pre>`;
  };

  renderer.link = function ({ href, title, tokens }) {
    const label = this.parser.parseInline(tokens);
    const resolved = resolveMarkdownHref(href ?? '');
    const titleAttr = title ? ` title="${escapeAttr(title)}"` : '';

    switch (resolved.kind) {
      case 'external':
        return `<a href="${escapeAttr(resolved.url)}" target="_blank" rel="noopener noreferrer" data-link-kind="external"${titleAttr}>${label}</a>`;
      case 'doc':
        return `<a href="#doc:${escapeAttr(resolved.slug)}" data-link-kind="doc" data-doc-slug="${escapeAttr(resolved.slug)}"${titleAttr}>${label}</a>`;
      case 'repo-file':
        return `<a href="#file:${escapeAttr(resolved.repoPath)}" data-link-kind="repo-file" data-repo-path="${escapeAttr(resolved.repoPath)}"${titleAttr}>${label}</a>`;
      case 'anchor':
        return `<a href="#${escapeAttr(resolved.hash)}" data-link-kind="anchor"${titleAttr}>${label}</a>`;
      case 'blocked':
        return `<span class="text-slate-500 line-through">${label}</span>`;
    }
  };

  return new Marked({
    gfm: true,
    breaks: false,
    renderer,
  });
}
