import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CourseSection,
  filterCourseSections,
  flattenFileTree,
  formatBytes,
} from './catalog.model';

const sampleSections: CourseSection[] = [
  {
    id: '02-essentials',
    order: 2,
    title: 'Angular Essentials — Standalone & Signals',
    track: 'Fondamenti',
    level: 'Base',
    summary: 'Componenti standalone e signals.',
    keyConcepts: ['Standalone Components', 'Signals'],
    studyDocSlug: '02-essentials',
    finalSnapshotName: '36-localstorage',
    finalSnapshotPath: 'code-snapshots/02-essentials/36-localstorage',
    totalSnapshotsInRepo: 36,
    attachmentsCount: 3,
    fileCount: 2,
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
            sizeBytes: 240,
            kind: 'file',
          },
          {
            name: 'app',
            relativePath: 'src/app',
            kind: 'folder',
            children: [
              {
                name: 'app.component.ts',
                repoPath: 'code-snapshots/02-essentials/36-localstorage/src/app/app.component.ts',
                relativeToSnapshot: 'src/app/app.component.ts',
                extension: '.ts',
                sizeBytes: 1500,
                kind: 'file',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: '10-change-detection',
    order: 10,
    title: 'Change Detection — OnPush & Zoneless',
    track: 'Architettura & Stato',
    level: 'Avanzato',
    summary: 'Zone.js vs OnPush e Zoneless.',
    keyConcepts: ['OnPush', 'Zoneless'],
    studyDocSlug: '10-change-detection',
    finalSnapshotName: '08-zoneless',
    finalSnapshotPath: 'code-snapshots/10-change-detection/08-zoneless',
    totalSnapshotsInRepo: 8,
    attachmentsCount: 1,
    fileCount: 0,
    highlightedFiles: [],
    fileTree: [],
  },
];

test('filterCourseSections filters by track and free-text query', () => {
  const byTrack = filterCourseSections(sampleSections, {
    query: '',
    track: 'Architettura & Stato',
  });
  assert.equal(byTrack.length, 1);
  assert.equal(byTrack[0].id, '10-change-detection');

  const byConcept = filterCourseSections(sampleSections, {
    query: 'zoneless',
    track: 'Tutte',
  });
  assert.equal(byConcept.length, 1);
  assert.equal(byConcept[0].id, '10-change-detection');

  const empty = filterCourseSections(sampleSections, {
    query: 'graphql',
    track: 'Tutte',
  });
  assert.equal(empty.length, 0);
});

test('flattenFileTree extracts nested files in order', () => {
  const flat = flattenFileTree(sampleSections[0].fileTree);
  assert.equal(flat.length, 2);
  assert.equal(flat[0].name, 'main.ts');
  assert.equal(flat[1].name, 'app.component.ts');
});

test('formatBytes formats bytes and kilobytes cleanly', () => {
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2.0 KB');
});
