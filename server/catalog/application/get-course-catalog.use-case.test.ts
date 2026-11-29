import test from 'node:test';
import assert from 'node:assert/strict';
import { CatalogRepositoryPort } from './catalog-repository.port';
import { CourseTreeGatewayPort } from './course-tree.port';
import { GetCourseCatalogUseCase } from './get-course-catalog.use-case';
import { LocalServerFilesScannerPort } from './local-server-files.port';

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

test('GetCourseCatalogUseCase appends Backend NestJS & Zod modules when localServerScanner is provided', async () => {
  const repo: CatalogRepositoryPort = {
    async loadCatalog() {
      return {
        courseTitle: 'Angular - The Complete Guide',
        repositoryUrl: 'https://github.com/alai-arpas/angular-complete-guide-course-resources',
        totalSections: 0,
        totalFilesInFinalSnapshots: 0,
        sourceCommitSha: 'd16fb4b',
        dataSource: 'json-catalog',
        sections: [],
      };
    },
  };
  const gateway: CourseTreeGatewayPort = {
    async fetchCourseTree() {
      return [];
    },
  };
  const scanner: LocalServerFilesScannerPort = {
    async scanServerAndCatalogFiles() {
      return [
        { repoPath: 'server/catalog/domain/catalog.schema.ts', sizeBytes: 1200 },
        { repoPath: 'data/catalog/manifest.json', sizeBytes: 600 },
        { repoPath: 'server/main.ts', sizeBytes: 400 },
      ];
    },
  };

  const useCase = new GetCourseCatalogUseCase(repo, gateway, scanner);
  const catalog = await useCase.execute();

  const serverSections = catalog.sections.filter((s) => s.track === 'Backend NestJS & Zod');
  assert.equal(serverSections.length, 2);
  assert.equal(catalog.totalSections, 2);
  assert.equal(catalog.totalFilesInFinalSnapshots, 3);
  assert.ok(serverSections.some((s) => s.id === 'nestjs-catalog-zod'));
  assert.ok(serverSections.some((s) => s.id === 'nestjs-core-bootstrap'));
});
