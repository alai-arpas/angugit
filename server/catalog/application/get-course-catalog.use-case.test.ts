import test from 'node:test';
import assert from 'node:assert/strict';
import { CatalogRepositoryPort } from './catalog-repository.port';
import { CourseTreeGatewayPort } from './course-tree.port';
import { GetCourseCatalogUseCase } from './get-course-catalog.use-case';

test('GetCourseCatalogUseCase prefers structured JSON repository when available without calling GitHub', async () => {
  let gatewayCalls = 0;
  const repo: CatalogRepositoryPort = {
    async loadCatalog() {
      return {
        courseTitle: 'Angular - The Complete Guide',
        repositoryUrl: 'https://github.com/alai-arpas/angular-complete-guide-course-resources',
        totalSections: 1,
        totalFilesInFinalSnapshots: 5,
        sourceCommitSha: 'd16fb4b',
        dataSource: 'json-catalog',
        sections: [],
      };
    },
  };
  const gateway: CourseTreeGatewayPort = {
    async fetchCourseTree() {
      gatewayCalls += 1;
      return [];
    },
  };

  const useCase = new GetCourseCatalogUseCase(repo, gateway);
  const catalog = await useCase.execute();

  assert.equal(catalog.dataSource, 'json-catalog');
  assert.equal(catalog.sourceCommitSha, 'd16fb4b');
  assert.equal(gatewayCalls, 0);
});

test('GetCourseCatalogUseCase falls back to GitHub tree gateway and caches when JSON catalog is absent', async () => {
  let gatewayCalls = 0;
  const emptyRepo: CatalogRepositoryPort = {
    async loadCatalog() {
      return null;
    },
  };
  const fakeGateway: CourseTreeGatewayPort = {
    async fetchCourseTree() {
      gatewayCalls += 1;
      return [
        { path: 'code-snapshots/02-essentials/36-localstorage/src/main.ts', type: 'blob', size: 120 },
      ];
    },
  };

  const useCase = new GetCourseCatalogUseCase(emptyRepo, fakeGateway);
  const first = await useCase.execute();
  const second = await useCase.execute();

  assert.equal(first.dataSource, 'github-live');
  assert.equal(first.totalSections, 1);
  assert.equal(first.sections[0]?.finalSnapshotName, '36-localstorage');
  assert.equal(second.totalFilesInFinalSnapshots, 1);
  assert.equal(gatewayCalls, 1);
});
