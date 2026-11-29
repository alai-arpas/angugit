import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  UPSTREAM_REPO_BRANCH,
  UPSTREAM_REPO_NAME,
  UPSTREAM_REPO_OWNER,
  UPSTREAM_REPO_URL,
} from '../../source-access/domain/remote-source-url.policy';
import { CATALOG_SCHEMA_VERSION } from '../domain/catalog.schema';
import { JsonCatalogRepositoryAdapter } from './json-catalog-repository.adapter';

function createTempDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'angugit-catalog-test-'));
}

function buildValidSectionPayload() {
  return {
    schemaVersion: CATALOG_SCHEMA_VERSION,
    generatedAt: '2026-11-29T12:00:00.000Z',
    sourceCommitSha: 'abcdef1234567890',
    section: {
      id: '02-essentials',
      order: 2,
      title: 'Fondamenti di Angular & Componenti',
      track: 'Fondamenti',
      level: 'Base',
      summary: 'Architettura a componenti standalone.',
      keyConcepts: ['Componenti Standalone'],
      studyDocSlug: '02-essentials',
      finalSnapshotName: '01-starting-project',
      finalSnapshotPath: 'code-snapshots/02-essentials/01-starting-project',
      finalSnapshotGithubUrl: `${UPSTREAM_REPO_URL}/tree/${UPSTREAM_REPO_BRANCH}/code-snapshots/02-essentials/01-starting-project`,
      totalSnapshotsInRepo: 1,
      attachmentsCount: 1,
      attachments: ['slides.pdf'],
      fileCount: 1,
      highlightedFiles: [
        {
          name: 'main.ts',
          repoPath: 'code-snapshots/02-essentials/01-starting-project/src/main.ts',
          relativeToSnapshot: 'src/main.ts',
          extension: '.ts',
          sizeBytes: 120,
          kind: 'file',
          githubUrl: `${UPSTREAM_REPO_URL}/blob/${UPSTREAM_REPO_BRANCH}/code-snapshots/02-essentials/01-starting-project/src/main.ts`,
        },
      ],
      fileTree: [
        {
          name: 'src',
          relativePath: 'src',
          kind: 'folder',
          children: [
            {
              name: 'main.ts',
              repoPath: 'code-snapshots/02-essentials/01-starting-project/src/main.ts',
              relativeToSnapshot: 'src/main.ts',
              extension: '.ts',
              sizeBytes: 120,
              kind: 'file',
              githubUrl: `${UPSTREAM_REPO_URL}/blob/${UPSTREAM_REPO_BRANCH}/code-snapshots/02-essentials/01-starting-project/src/main.ts`,
            },
          ],
        },
      ],
    },
  };
}

function buildValidManifestPayload() {
  return {
    schemaVersion: CATALOG_SCHEMA_VERSION,
    courseTitle: 'Angular - The Complete Guide',
    repositoryUrl: UPSTREAM_REPO_URL,
    owner: UPSTREAM_REPO_OWNER,
    repo: UPSTREAM_REPO_NAME,
    branch: UPSTREAM_REPO_BRANCH,
    sourceCommitSha: 'abcdef1234567890',
    generatedAt: '2026-11-29T12:00:00.000Z',
    totalSections: 1,
    totalFilesInFinalSnapshots: 1,
    sections: [
      {
        id: '02-essentials',
        order: 2,
        title: 'Fondamenti di Angular & Componenti',
        track: 'Fondamenti',
        level: 'Base',
        finalSnapshotName: '01-starting-project',
        finalSnapshotPath: 'code-snapshots/02-essentials/01-starting-project',
        totalSnapshotsInRepo: 1,
        attachmentsCount: 1,
        fileCount: 1,
        sectionFile: 'sections/02-essentials.json',
      },
    ],
  };
}

test('JsonCatalogRepositoryAdapter: returns null when manifest.json is missing', async () => {
  const dir = createTempDir();
  try {
    const adapter = JsonCatalogRepositoryAdapter.createForDirectory(dir);
    const catalog = await adapter.loadCatalog();
    assert.equal(catalog, null);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('JsonCatalogRepositoryAdapter: loads and validates manifest + section JSON files', async () => {
  const dir = createTempDir();
  try {
    fs.mkdirSync(path.join(dir, 'sections'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(buildValidManifestPayload()));
    fs.writeFileSync(
      path.join(dir, 'sections', '02-essentials.json'),
      JSON.stringify(buildValidSectionPayload())
    );

    const adapter = JsonCatalogRepositoryAdapter.createForDirectory(dir);
    const catalog = await adapter.loadCatalog();
    assert.ok(catalog);
    assert.equal(catalog.dataSource, 'json-catalog');
    assert.equal(catalog.sourceCommitSha, 'abcdef1234567890');
    assert.equal(catalog.totalSections, 1);
    assert.equal(catalog.totalFilesInFinalSnapshots, 1);
    assert.equal(catalog.sections[0].id, '02-essentials');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('JsonCatalogRepositoryAdapter: rejects tampered section JSON failing Zod schema', async () => {
  const dir = createTempDir();
  try {
    fs.mkdirSync(path.join(dir, 'sections'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(buildValidManifestPayload()));
    const tampered = buildValidSectionPayload();
    tampered.section.highlightedFiles[0].githubUrl = 'https://evil.example.com/payload.ts';
    fs.writeFileSync(path.join(dir, 'sections', '02-essentials.json'), JSON.stringify(tampered));

    const adapter = JsonCatalogRepositoryAdapter.createForDirectory(dir);
    await assert.rejects(() => adapter.loadCatalog());
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('JsonCatalogRepositoryAdapter: rejects symlink escaping sections directory', async () => {
  const dir = createTempDir();
  const outsideDir = createTempDir();
  try {
    fs.mkdirSync(path.join(dir, 'sections'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'manifest.json'), JSON.stringify(buildValidManifestPayload()));

    const outsideFile = path.join(outsideDir, 'escaped.json');
    fs.writeFileSync(outsideFile, JSON.stringify(buildValidSectionPayload()));
    fs.symlinkSync(outsideFile, path.join(dir, 'sections', '02-essentials.json'));

    const adapter = JsonCatalogRepositoryAdapter.createForDirectory(dir);
    await assert.rejects(() => adapter.loadCatalog(), /Symlink sezione non consentito/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(outsideDir, { recursive: true, force: true });
  }
});
