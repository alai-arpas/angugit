import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeRequestPath, validateSafePathPolicy } from './safe-repo-path.policy';

test('accepts valid paths inside code-snapshots and docs/study', () => {
  const snap = validateSafePathPolicy('code-snapshots/02-essentials/36-localstorage/src/main.ts');
  assert.equal(snap.ok, true);
  if (snap.ok) {
    assert.equal(snap.matchedRoot, 'code-snapshots');
    assert.equal(snap.fileName, 'main.ts');
    assert.equal(snap.extension, '.ts');
  }

  const doc = validateSafePathPolicy('docs/study/02-essentials.md');
  assert.equal(doc.ok, true);
  if (doc.ok) {
    assert.equal(doc.matchedRoot, 'docs/study');
    assert.equal(doc.extension, '.md');
  }
});

test('blocks traversal, encoded traversal, null bytes, backslashes, and absolute paths', () => {
  assert.equal(validateSafePathPolicy('code-snapshots/../../package.json').ok, false);
  assert.equal(validateSafePathPolicy('code-snapshots/%2e%2e/package.json').ok, false);
  assert.equal(validateSafePathPolicy('../.env').ok, false);
  assert.equal(normalizeRequestPath('code-snapshots/a\0b.ts'), null);
  assert.equal(normalizeRequestPath('code-snapshots\\a\\b.ts'), null);
  assert.equal(normalizeRequestPath('/etc/passwd'), null);
  assert.equal(normalizeRequestPath('C:/Windows/win.ini'), null);
});

test('blocks hidden files, secret filenames, non-allowlisted dirs, and disallowed extensions', () => {
  assert.equal(validateSafePathPolicy('.env').ok, false);
  assert.equal(validateSafePathPolicy('package.json').ok, false);
  assert.equal(validateSafePathPolicy('attachments/02-essentials/slide.md').ok, false);
  assert.equal(validateSafePathPolicy('code-snapshots/02-essentials/notes.sh').ok, false);
  assert.equal(validateSafePathPolicy('code-snapshots/02-essentials/api-secret.ts').ok, false);
  assert.equal(validateSafePathPolicy('code-snapshots/02-essentials/.gitignore').ok, false);
});
