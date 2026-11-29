import { inject, Injectable } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import DOMPurify from 'dompurify';
import { Marked } from 'marked';
import { CodeHighlighterService } from '../../catalog/infrastructure/code-highlighter.service';
import { createStudyMarkdownParser } from '../domain/markdown-parser.factory';

@Injectable({ providedIn: 'root' })
export class SafeMarkdownRendererService {
  private readonly highlighter = inject(CodeHighlighterService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly markedInstance: Marked;

  constructor() {
    this.markedInstance = createStudyMarkdownParser((text, lang) =>
      this.highlighter.highlightBlock(text, lang)
    );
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
