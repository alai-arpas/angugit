import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CATALOG_SCHEMA_VERSION,
  parseCatalogManifest,
  parseCourseSectionFile,
} from './catalog.schema';

test('validates a well-formed catalog manifest and section file with Zod', () => {
  const manifest = parseCatalogManifest({
    schemaVersion: CATALOG_SCHEMA_VERSION,
    courseTitle: 'Angular - The Complete Guide',
    repositoryUrl: 'https://github.com/alai-arpas/angular-complete-guide-course-resources',
    owner: 'alai-arpas',
    repo: 'angular-complete-guide-course-resources',
    branch: 'main',
    sourceCommitSha: 'd16fb4b1234567890',
    generatedAt: '2026-11-29T10:00:00.000Z',
    totalSections: 1,
    totalFilesInFinalSnapshots: 1,
    sections: [
      {
        id: '02-essentials',
        order: 2,
        title: 'Angular Essentials',
        track: 'Fondamenti',
        level: 'Base',
        finalSnapshotName: '36-localstorage',
        finalSnapshotPath: 'code-snapshots/02-essentials/36-localstorage',
        totalSnapshotsInRepo: 36,
        attachmentsCount: 1,
        fileCount: 1,
        sectionFile: 'sections/02-essentials.json',
      },
    ],
  });

  assert.equal(manifest.sections[0]?.sectionFile, 'sections/02-essentials.json');

  const sectionFile = parseCourseSectionFile({
    schemaVersion: CATALOG_SCHEMA_VERSION,
    generatedAt: '2026-11-29T10:00:00.000Z',
    sourceCommitSha: 'd16fb4b1234567890',
    section: {
      id: '02-essentials',
      order: 2,
      title: 'Angular Essentials',
      track: 'Fondamenti',
      level: 'Base',
      summary: 'Guida base',
      keyConcepts: ['Signals'],
      studyDocSlug: '02-essentials',
      finalSnapshotName: '36-localstorage',
      finalSnapshotPath: 'code-snapshots/02-essentials/36-localstorage',
      finalSnapshotGithubUrl:
        'https://github.com/alai-arpas/angular-complete-guide-course-resources/tree/main/code-snapshots/02-essentials/36-localstorage',
      totalSnapshotsInRepo: 36,
      attachmentsCount: 1,
      attachments: ['slides.pdf'],
      fileCount: 1,
      highlightedFiles: [
        {
          name: 'main.ts',
          repoPath: 'code-snapshots/02-essentials/36-localstorage/src/main.ts',
          relativeToSnapshot: 'src/main.ts',
          extension: '.ts',
          sizeBytes: 120,
          kind: 'file',
          githubUrl:
            'https://github.com/alai-arpas/angular-complete-guide-course-resources/blob/main/code-snapshots/02-essentials/36-localstorage/src/main.ts',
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
              repoPath: 'code-snapshots/02-essentials/36-localstorage/src/main.ts',
              relativeToSnapshot: 'src/main.ts',
              extension: '.ts',
              sizeBytes: 120,
              kind: 'file',
              githubUrl:
                'https://github.com/alai-arpas/angular-complete-guide-course-resources/blob/main/code-snapshots/02-essentials/36-localstorage/src/main.ts',
            },
          ],
        },
      ],
    },
  });

  assert.equal(sectionFile.section.id, '02-essentials');
});

test('rejects tampered sectionFile traversal paths, untrusted URLs, and invalid schema versions', () => {
  assert.throws(() =>
    parseCatalogManifest({
      schemaVersion: 1,
      courseTitle: 'Angular - The Complete Guide',
      repositoryUrl: 'https://github.com/alai-arpas/angular-complete-guide-course-resources',
      owner: 'alai-arpas',
      repo: 'angular-complete-guide-course-resources',
      branch: 'main',
      sourceCommitSha: 'd16fb4b1234567890',
      generatedAt: '2026-11-29T10:00:00.000Z',
      totalSections: 1,
      totalFilesInFinalSnapshots: 1,
      sections: [
        {
          id: '02-essentials',
          order: 2,
          title: 'Angular Essentials',
          track: 'Fondamenti',
          level: 'Base',
          finalSnapshotName: '36-localstorage',
          finalSnapshotPath: 'code-snapshots/02-essentials/36-localstorage',
          totalSnapshotsInRepo: 36,
          attachmentsCount: 0,
          fileCount: 1,
          sectionFile: '../package.json',
        },
      ],
    })
  );

  assert.throws(() =>
    parseCourseSectionFile({
      schemaVersion: 1,
      generatedAt: '2026-11-29T10:00:00.000Z',
      sourceCommitSha: 'd16fb4b',
      section: {
        id: '02-essentials',
        order: 2,
        title: 'Angular Essentials',
        track: 'Fondamenti',
        level: 'Base',
        summary: 'Test',
        keyConcepts: [],
        studyDocSlug: '02-essentials',
        finalSnapshotName: '36-localstorage',
        finalSnapshotPath: 'code-snapshots/02-essentials/36-localstorage',
        totalSnapshotsInRepo: 1,
        attachmentsCount: 0,
        fileCount: 1,
        highlightedFiles: [],
        fileTree: [
          {
            name: 'src',
            relativePath: 'src',
            kind: 'folder',
            children: [
              {
                name: 'main.ts',
                repoPath: 'code-snapshots/02-essentials/36-localstorage/src/main.ts',
                relativeToSnapshot: 'src/main.ts',
                extension: '.ts',
                sizeBytes: 10,
                kind: 'file',
                githubUrl: 'https://evil.example.com/main.ts',
              },
            ],
          },
        ],
      },
    })
  );
});
