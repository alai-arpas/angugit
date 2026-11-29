import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { buildServerCatalogSections } from './server-modules-catalog.policy';

test('builds the 4 Backend NestJS & Zod sections with highlighted files and folder trees', () => {
  const sections = buildServerCatalogSections([
    { repoPath: 'server/main.ts', sizeBytes: 1600 },
    { repoPath: 'server/app.module.ts', sizeBytes: 400 },
    { repoPath: 'server/catalog/domain/catalog.schema.ts', sizeBytes: 5100 },
    { repoPath: 'server/catalog/application/get-course-catalog.use-case.ts', sizeBytes: 1700 },
    { repoPath: 'data/catalog/manifest.json', sizeBytes: 7200 },
    { repoPath: 'data/catalog/sections/02-essentials.json', sizeBytes: 25500 },
    { repoPath: 'server/study-docs/domain/study-doc.parser.ts', sizeBytes: 2800 },
    { repoPath: 'server/shared/domain/safe-repo-path.policy.ts', sizeBytes: 3200 },
    { repoPath: 'server/source-access/application/read-source-file.use-case.ts', sizeBytes: 1900 },
  ]);

  assert.equal(sections.length, 4);
  assert.deepEqual(
    sections.map((s) => s.id),
    ['nestjs-catalog-zod', 'nestjs-study-docs', 'nestjs-source-access', 'nestjs-core-bootstrap']
  );

  const catalogZod = sections[0];
  assert.equal(catalogZod.track, 'Backend NestJS & Zod');
  assert.equal(catalogZod.fileCount, 4);
  assert.ok(
    catalogZod.highlightedFiles.some((f) => f.repoPath === 'server/catalog/domain/catalog.schema.ts')
  );
  assert.ok(catalogZod.highlightedFiles.some((f) => f.repoPath === 'data/catalog/manifest.json'));
  assert.ok(catalogZod.fileTree.length > 0);
});
