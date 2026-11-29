import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { createStudyMarkdownParser } from './markdown-parser.factory';

test('renders links with inline code spans, bold text, and without nested paragraphs', () => {
  const parser = createStudyMarkdownParser((code) => code);
  const md = [
    '- Vedi [`@angular/core`](https://angular.dev/api/core)',
    '- Leggi [**Architettura NestJS**](architettura-nestjs-ddd.md)',
    '- Apri [main.ts](code-snapshots/02-essentials/36-localstorage/src/main.ts)',
  ].join('\n');

  const html = parser.parse(md, { async: false }) as string;
  assert.match(html, /<a href="https:\/\/angular\.dev\/api\/core"[^>]*><code>@angular\/core<\/code><\/a>/);
  assert.match(html, /<a href="#doc:architettura-nestjs-ddd"[^>]*><strong>Architettura NestJS<\/strong><\/a>/);
  assert.match(html, /data-link-kind="repo-file"/);
  assert.equal(/<a\b[^>]*>\s*<p\b/i.test(html), false);
});

test('parses every real Markdown document in docs/study without throwing', () => {
  const parser = createStudyMarkdownParser((code) => code);
  const docsDir = path.resolve(process.cwd(), 'docs', 'study');
  const files = fs.readdirSync(docsDir).filter((name) => name.endsWith('.md')).sort();
  assert.ok(files.length >= 20, 'Expected at least 20 study docs');

  for (const file of files) {
    const raw = fs.readFileSync(path.join(docsDir, file), 'utf8');
    const html = parser.parse(raw, { async: false }) as string;
    assert.ok(html.length > 0, `Rendered HTML should not be empty for ${file}`);
    assert.equal(
      /<a\b[^>]*>\s*<p\b/i.test(html),
      false,
      `Link should not wrap <p> in ${file}`
    );
  }
});
