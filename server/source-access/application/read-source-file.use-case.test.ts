import test from 'node:test';
import assert from 'node:assert/strict';
import { ReadSourceFileUseCase } from './read-source-file.use-case';
import {
  LocalSourceFileReaderPort,
  RemoteSourceFileReaderPort,
} from './source-file-reader.port';

function createUseCase() {
  let localCalls = 0;
  let remoteCalls = 0;

  const localReader: LocalSourceFileReaderPort = {
    async readLocalFile(rawPath) {
      localCalls += 1;
      return {
        ok: true,
        normalizedRelativePath: rawPath,
        fileName: '02-essentials.md',
        extension: '.md',
        sizeBytes: 18,
        content: '# Essentials\nBody\n',
      };
    },
  };

  const remoteReader: RemoteSourceFileReaderPort = {
    async readRemoteFile(normalizedRelativePath) {
      remoteCalls += 1;
      return {
        ok: true,
        normalizedRelativePath,
        fileName: 'main.ts',
        extension: '.ts',
        sizeBytes: 24,
        content: 'bootstrapApplication();',
        githubUrl:
          'https://github.com/alai-arpas/angular-complete-guide-course-resources/blob/main/' +
          normalizedRelativePath,
      };
    },
  };

  return {
    useCase: new ReadSourceFileUseCase(localReader, remoteReader),
    getCounts: () => ({ localCalls, remoteCalls }),
  };
}

test('routes code-snapshots to remote reader and docs/study to local reader', async () => {
  const { useCase, getCounts } = createUseCase();

  const remoteRes = await useCase.execute(
    'code-snapshots/02-essentials/36-localstorage/src/main.ts'
  );
  assert.equal(remoteRes.ok, true);
  if (remoteRes.ok) {
    assert.equal(remoteRes.document.language, 'typescript');
    assert.equal(remoteRes.document.lineCount, 1);
    assert.ok(remoteRes.document.githubUrl?.startsWith('https://github.com/'));
  }

  const localRes = await useCase.execute('docs/study/02-essentials.md');
  assert.equal(localRes.ok, true);
  if (localRes.ok) {
    assert.equal(localRes.document.language, 'markdown');
    assert.equal(localRes.document.lineCount, 3);
    assert.equal(localRes.document.githubUrl, undefined);
  }

  const serverRes = await useCase.execute('server/catalog/domain/catalog.schema.ts');
  assert.equal(serverRes.ok, true);
  const catalogJsonRes = await useCase.execute('data/catalog/manifest.json');
  assert.equal(catalogJsonRes.ok, true);

  assert.deepEqual(getCounts(), { localCalls: 3, remoteCalls: 1 });
});

test('rejects missing or forbidden paths before calling any adapter', async () => {
  const { useCase, getCounts } = createUseCase();

  const emptyRes = await useCase.execute('');
  assert.equal(emptyRes.ok, false);
  if (!emptyRes.ok) assert.equal(emptyRes.code, 'INVALID_PATH');

  const traversalRes = await useCase.execute('code-snapshots/../../package.json');
  assert.equal(traversalRes.ok, false);
  if (!traversalRes.ok) assert.equal(traversalRes.code, 'FORBIDDEN_PATH');

  assert.deepEqual(getCounts(), { localCalls: 0, remoteCalls: 0 });
});
