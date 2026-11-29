import test from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { normalizeRequestPath, resolveSafeRepoPath } from './file-confinement.guard';
import { buildSafeRawGitHubUrl } from '../github/github-course-source.service';

function createTempRepo(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ang-hub-guard-'));
  fs.mkdirSync(path.join(root, 'code-snapshots', '02-essentials', '36-localstorage', 'src'), {
    recursive: true,
  });
  fs.mkdirSync(path.join(root, 'docs', 'study'), { recursive: true });
  fs.mkdirSync(path.join(root, 'attachments', '02-essentials'), { recursive: true });
  fs.writeFileSync(
    path.join(root, 'code-snapshots', '02-essentials', '36-localstorage', 'src', 'main.ts'),
    'console.log("ok");\n'
  );
  fs.writeFileSync(path.join(root, 'docs', 'study', '02-essentials.md'), '# Essentials\n');
  fs.writeFileSync(path.join(root, '.env'), 'SECRET=123\n');
  fs.writeFileSync(path.join(root, 'package.json'), '{"name":"test"}\n');
  fs.writeFileSync(
    path.join(root, 'code-snapshots', '02-essentials', 'notes.sh'),
    '#!/bin/sh\necho hi\n'
  );
  fs.writeFileSync(
    path.join(root, 'code-snapshots', '02-essentials', 'api-secret.ts'),
    'export const x = 1;\n'
  );
  fs.writeFileSync(path.join(root, 'attachments', '02-essentials', 'slide.md'), '# Slide\n');
  return root;
}

test('allows valid TypeScript file inside code-snapshots', () => {
  const root = createTempRepo();
  try {
    const res = resolveSafeRepoPath(
      root,
      'code-snapshots/02-essentials/36-localstorage/src/main.ts'
    );
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.extension, '.ts');
      assert.equal(
        res.normalizedRelativePath,
        'code-snapshots/02-essentials/36-localstorage/src/main.ts'
      );
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('allows valid Markdown file inside docs/study', () => {
  const root = createTempRepo();
  try {
    const res = resolveSafeRepoPath(root, 'docs/study/02-essentials.md');
    assert.equal(res.ok, true);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('blocks path traversal attempts with .. and encoded traversal', () => {
  const root = createTempRepo();
  try {
    const r1 = resolveSafeRepoPath(root, 'code-snapshots/../../package.json');
    assert.equal(r1.ok, false);
    const r2 = resolveSafeRepoPath(root, 'code-snapshots/%2e%2e/package.json');
    assert.equal(r2.ok, false);
    const r3 = resolveSafeRepoPath(root, '../.env');
    assert.equal(r3.ok, false);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('blocks hidden files, secret filenames, non-allowlisted dirs, and disallowed extensions', () => {
  const root = createTempRepo();
  try {
    assert.equal(resolveSafeRepoPath(root, '.env').ok, false);
    assert.equal(resolveSafeRepoPath(root, 'package.json').ok, false);
    assert.equal(resolveSafeRepoPath(root, 'attachments/02-essentials/slide.md').ok, false);
    assert.equal(resolveSafeRepoPath(root, 'code-snapshots/02-essentials/notes.sh').ok, false);
    assert.equal(resolveSafeRepoPath(root, 'code-snapshots/02-essentials/api-secret.ts').ok, false);
    assert.equal(normalizeRequestPath('code-snapshots/a\0b.ts'), null);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('blocks symlink escaping outside code-snapshots', () => {
  const root = createTempRepo();
  const outsideFile = path.join(os.tmpdir(), `outside-${Date.now()}.ts`);
  fs.writeFileSync(outsideFile, 'export const leaked = true;\n');
  const symlinkPath = path.join(root, 'code-snapshots', '02-essentials', 'escape.ts');
  fs.symlinkSync(outsideFile, symlinkPath);
  try {
    const res = resolveSafeRepoPath(root, 'code-snapshots/02-essentials/escape.ts');
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.code, 'FORBIDDEN_PATH');
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(outsideFile, { force: true });
  }
});

test('builds safe raw GitHub URL only for allowlisted code-snapshots paths', () => {
  const okRes = buildSafeRawGitHubUrl('code-snapshots/02-essentials/36-localstorage/src/main.ts');
  assert.equal(okRes.ok, true);
  if (okRes.ok) {
    assert.equal(
      okRes.url,
      'https://raw.githubusercontent.com/alai-arpas/angular-complete-guide-course-resources/main/code-snapshots/02-essentials/36-localstorage/src/main.ts'
    );
    assert.equal(
      okRes.githubUrl,
      'https://github.com/alai-arpas/angular-complete-guide-course-resources/blob/main/code-snapshots/02-essentials/36-localstorage/src/main.ts'
    );
  }

  assert.equal(buildSafeRawGitHubUrl('docs/study/02-essentials.md').ok, false);
  assert.equal(buildSafeRawGitHubUrl('code-snapshots/../../package.json').ok, false);
  assert.equal(buildSafeRawGitHubUrl('code-snapshots/02-essentials/.env').ok, false);
  assert.equal(buildSafeRawGitHubUrl('code-snapshots/02-essentials/script.sh').ok, false);
});
