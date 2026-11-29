import { Injectable } from '@angular/core';
import DOMPurify from 'dompurify';
import hljs from 'highlight.js/lib/core';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import css from 'highlight.js/lib/languages/css';
import scss from 'highlight.js/lib/languages/scss';
import json from 'highlight.js/lib/languages/json';
import markdown from 'highlight.js/lib/languages/markdown';
import bash from 'highlight.js/lib/languages/bash';

hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('ts', typescript);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('html', xml);
hljs.registerLanguage('css', css);
hljs.registerLanguage('scss', scss);
hljs.registerLanguage('json', json);
hljs.registerLanguage('markdown', markdown);
hljs.registerLanguage('md', markdown);
hljs.registerLanguage('bash', bash);

@Injectable({ providedIn: 'root' })
export class CodeHighlighterService {
  highlightBlock(code: string, language?: string): string {
    const safeLang = language && hljs.getLanguage(language) ? language : 'typescript';
    const rawHtml =
      safeLang && hljs.getLanguage(safeLang)
        ? hljs.highlight(code, { language: safeLang, ignoreIllegals: true }).value
        : this.escapeHtml(code);

    return DOMPurify.sanitize(rawHtml, {
      ALLOWED_TAGS: ['span'],
      ALLOWED_ATTR: ['class'],
    });
  }

  highlightLines(code: string, language?: string): string[] {
    const normalized = code.replace(/\r\n/g, '\n');
    const lines = normalized.split('\n');
    const safeLang = language && hljs.getLanguage(language) ? language : null;

    return lines.map((line) => {
      if (!line) return '&nbsp;';
      const highlighted = safeLang
        ? hljs.highlight(line, { language: safeLang, ignoreIllegals: true }).value
        : this.escapeHtml(line);
      return DOMPurify.sanitize(highlighted, {
        ALLOWED_TAGS: ['span'],
        ALLOWED_ATTR: ['class'],
      });
    });
  }

  private escapeHtml(raw: string): string {
    return raw
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
