import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSafeRawGitHubUrl } from './remote-source-url.policy';
import { countLines, resolveLanguageFromExtension } from './source-file.model';

test('builds safe raw and blob GitHub URLs strictly for code-snapshots paths', () => {
  const res = buildSafeRawGitHubUrl('code-snapshots/02-essentials/36-localstorage/src/main.ts');
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(
      res.rawUrl,
      'https://raw.githubusercontent.com/alai-arpas/angular-complete-guide-course-resources/main/code-snapshots/02-essentials/36-localstorage/src/main.ts'
    );
    assert.equal(
      res.githubUrl,
      'https://github.com/alai-arpas/angular-complete-guide-course-resources/blob/main/code-snapshots/02-essentials/36-localstorage/src/main.ts'
    );
    assert.equal(res.fileName, 'main.ts');
  }
});

test('rejects docs/study, traversal, hidden files, and disallowed extensions for remote GitHub fetch', () => {
  assert.equal(buildSafeRawGitHubUrl('docs/study/02-essentials.md').ok, false);
  assert.equal(buildSafeRawGitHubUrl('code-snapshots/../../package.json').ok, false);
  assert.equal(buildSafeRawGitHubUrl('code-snapshots/02-essentials/.env').ok, false);
  assert.equal(buildSafeRawGitHubUrl('code-snapshots/02-essentials/run.sh').ok, false);
});

test('maps extensions to highlight languages and counts lines accurately', () => {
  assert.equal(resolveLanguageFromExtension('.ts'), 'typescript');
  assert.equal(resolveLanguageFromExtension('.html'), 'xml');
  assert.equal(resolveLanguageFromExtension('.unknown'), 'plaintext');
  assert.equal(countLines(''), 0);
  assert.equal(countLines('a\nb\nc'), 3);
});
