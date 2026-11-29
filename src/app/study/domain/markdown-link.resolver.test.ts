import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveMarkdownHref } from './markdown-link.resolver';

test('resolves internal .md study doc links cleanly', () => {
  assert.deepEqual(resolveMarkdownHref('./10-change-detection.md'), {
    kind: 'doc',
    slug: '10-change-detection',
  });
  assert.deepEqual(resolveMarkdownHref('docs/study/percorso-pratico.md'), {
    kind: 'doc',
    slug: 'percorso-pratico',
  });
});

test('resolves real repository code-snapshots links for Source Code Drawer', () => {
  assert.deepEqual(
    resolveMarkdownHref('code-snapshots/12-http/12-interceptors/src/main.ts'),
    {
      kind: 'repo-file',
      repoPath: 'code-snapshots/12-http/12-interceptors/src/main.ts',
    }
  );
});

test('resolves external https URLs as external links', () => {
  assert.deepEqual(resolveMarkdownHref('https://angular.dev/guide/signals'), {
    kind: 'external',
    url: 'https://angular.dev/guide/signals',
  });
});

test('blocks dangerous schemes and path traversal links', () => {
  assert.equal(resolveMarkdownHref('javascript:alert(1)').kind, 'blocked');
  assert.equal(resolveMarkdownHref('data:text/html,<script>alert(1)</script>').kind, 'blocked');
  assert.equal(resolveMarkdownHref('../../.env').kind, 'blocked');
});
