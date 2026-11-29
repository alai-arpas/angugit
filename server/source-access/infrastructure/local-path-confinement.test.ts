import test from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { resolveSafeLocalFilePath } from './local-path-confinement';

function createTempRepo(): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ang-hub-confine-'));
  fs.mkdirSync(path.join(root, 'docs', 'study'), { recursive: true });
  fs.writeFileSync(path.join(root, 'docs', 'study', '02-essentials.md'), '# Essentials\n');
  fs.writeFileSync(path.join(root, 'package.json'), '{"name":"test"}\n');
  return root;
}

test('resolves valid local study doc inside docs/study', () => {
  const root = createTempRepo();
  try {
    const res = resolveSafeLocalFilePath(root, 'docs/study/02-essentials.md');
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.fileName, '02-essentials.md');
      assert.equal(res.extension, '.md');
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('blocks symlink escaping outside docs/study', () => {
  const root = createTempRepo();
  const outsideFile = path.join(os.tmpdir(), `outside-${Date.now()}.md`);
  fs.writeFileSync(outsideFile, '# Leaked\n');
  const symlinkPath = path.join(root, 'docs', 'study', 'escape.md');
  fs.symlinkSync(outsideFile, symlinkPath);
  try {
    const res = resolveSafeLocalFilePath(root, 'docs/study/escape.md');
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.code, 'FORBIDDEN_PATH');
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    fs.rmSync(outsideFile, { force: true });
  }
});
