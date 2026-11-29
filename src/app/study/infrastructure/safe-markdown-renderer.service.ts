import { inject, Injectable } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import DOMPurify from 'dompurify';
import { Marked, Renderer } from 'marked';
import { CodeHighlighterService } from '../../catalog/infrastructure/code-highlighter.service';
import { resolveMarkdownHref } from '../domain/markdown-link.resolver';

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

@Injectable({ providedIn: 'root' })
export class SafeMarkdownRendererService {
  private readonly highlighter = inject(CodeHighlighterService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly markedInstance: Marked;

  constructor() {
    const renderer = new Renderer();

    renderer.code = ({ text, lang }) => {
      const highlighted = this.highlighter.highlightBlock(text, lang);
      const safeLang = escapeAttr(lang ?? 'text');
      return `<pre class="study-code-block" data-lang="${safeLang}"><code class="hljs">${highlighted}</code></pre>`;
    };

    renderer.link = ({ href, title, tokens }) => {
      const label = this.markedInstance.parser(tokens);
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

    this.markedInstance = new Marked({
      gfm: true,
      breaks: false,
      renderer,
    });
  }

  render(markdown: string): SafeHtml {
    const rawHtml = this.markedInstance.parse(markdown, { async: false }) as string;
    const cleanHtml = DOMPurify.sanitize(rawHtml, {
      ALLOWED_TAGS: [
        'h1',
        'h2',
        'h3',
        'h4',
        'p',
        'ul',
        'ol',
        'li',
        'a',
        'strong',
        'em',
        'code',
        'pre',
        'blockquote',
        'hr',
        'table',
        'thead',
        'tbody',
        'tr',
        'th',
        'td',
        'span',
        'input',
        'br',
      ],
      ALLOWED_ATTR: [
        'href',
        'title',
        'target',
        'rel',
        'class',
        'data-link-kind',
        'data-doc-slug',
        'data-repo-path',
        'data-lang',
        'type',
        'checked',
        'disabled',
      ],
    });

    return this.sanitizer.bypassSecurityTrustHtml(cleanHtml);
  }
}
