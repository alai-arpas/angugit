import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCatalogFromTree,
  selectFinalSnapshotName,
} from './catalog-builder.policy';
import { SECTION_DIDACTIC_METADATA } from './catalog.metadata';

test('selectFinalSnapshotName prioritizes preferred snapshot, then highest numeric prefix', () => {
  assert.equal(
    selectFinalSnapshotName(['01-start', '06-finished', 'services-nosignals'], '06-finished'),
    '06-finished'
  );
  assert.equal(
    selectFinalSnapshotName(['01-start', '02-mid', '10-end', 'extra-folder']),
    '10-end'
  );
  assert.equal(selectFinalSnapshotName([]), null);
});

test('buildCatalogFromTree builds sorted sections, file trees, attachments count, and ignores noise files', () => {
  const catalog = buildCatalogFromTree(
    [
      { path: 'attachments/10-change-detection/slides.pdf', type: 'blob', size: 1200 },
      { path: 'code-snapshots/10-change-detection/01-starting-project/src/main.ts', type: 'blob', size: 100 },
      { path: 'code-snapshots/10-change-detection/08-zoneless/package.json', type: 'blob', size: 500 },
      { path: 'code-snapshots/10-change-detection/08-zoneless/package-lock.json', type: 'blob', size: 9999 },
      { path: 'code-snapshots/10-change-detection/08-zoneless/src/main.ts', type: 'blob', size: 220 },
      { path: 'code-snapshots/10-change-detection/08-zoneless/src/app/app.component.ts', type: 'blob', size: 420 },
      { path: 'code-snapshots/10-change-detection/08-zoneless/src/app/app.component.spec.ts', type: 'blob', size: 300 },
      { path: 'code-snapshots/10-change-detection/08-zoneless/public/logo.png', type: 'blob', size: 1000 },
    ],
    SECTION_DIDACTIC_METADATA,
    'https://github.com/alai-arpas/angular-complete-guide-course-resources'
  );

  assert.equal(catalog.totalSections, 1);
  assert.equal(catalog.totalFilesInFinalSnapshots, 3);

  const section = catalog.sections[0];
  assert.equal(section.id, '10-change-detection');
  assert.equal(section.finalSnapshotName, '08-zoneless');
  assert.equal(section.totalSnapshotsInRepo, 2);
  assert.equal(section.attachmentsCount, 1);
  assert.equal(section.fileTree[0]?.name, 'src');
  assert.equal(section.fileTree[1]?.name, 'Configurazione root');
  assert.equal(section.highlightedFiles[0]?.name, 'main.ts');
});
