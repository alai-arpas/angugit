import test from 'node:test';
import assert from 'node:assert/strict';
import { CourseTreeGatewayPort } from './course-tree.port';
import { GetCourseCatalogUseCase } from './get-course-catalog.use-case';

test('GetCourseCatalogUseCase builds catalog via gateway port and caches subsequent calls', async () => {
  let gatewayCalls = 0;
  const fakeGateway: CourseTreeGatewayPort = {
    async fetchCourseTree() {
      gatewayCalls += 1;
      return [
        { path: 'code-snapshots/02-essentials/36-localstorage/src/main.ts', type: 'blob', size: 120 },
      ];
    },
  };

  const useCase = new GetCourseCatalogUseCase(fakeGateway);
  const first = await useCase.execute();
  const second = await useCase.execute();

  assert.equal(first.totalSections, 1);
  assert.equal(first.sections[0]?.finalSnapshotName, '36-localstorage');
  assert.equal(second.totalFilesInFinalSnapshots, 1);
  assert.equal(gatewayCalls, 1);
});
