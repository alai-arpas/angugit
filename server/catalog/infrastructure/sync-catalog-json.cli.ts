/**
 * @file Script CLI (`npm run sync:catalog`) per sincronizzare la struttura del corso in JSON.
 * @boundedContext Catalog
 * @layer Infrastructure (CLI / Batch Sync)
 *
 * Interroga una sola volta la GitHub API (`commits/main` + `git/trees/main?recursive=1`),
 * applica la policy pura {@link buildCatalogFromTree}, valida ogni payload con Zod e genera
 * `data/catalog/manifest.json` più i 15 file separati `data/catalog/sections/<id>.json`.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  GITHUB_API_ORIGIN,
  UPSTREAM_REPO_BRANCH,
  UPSTREAM_REPO_NAME,
  UPSTREAM_REPO_OWNER,
  UPSTREAM_REPO_URL,
} from '../../source-access/domain/remote-source-url.policy';
import { buildCatalogFromTree } from '../domain/catalog-builder.policy';
import {
  CATALOG_SCHEMA_VERSION,
  CatalogManifest,
  CourseSectionFile,
  parseCatalogManifest,
  parseCourseSectionFile,
} from '../domain/catalog.schema';
import { SECTION_DIDACTIC_METADATA } from '../domain/catalog.metadata';
import { GitHubTreeGatewayAdapter } from './github-tree-gateway.adapter';

const FETCH_TIMEOUT_MS = 10_000;
const COMMIT_SHA_REGEX = /^[0-9a-f]{7,40}$/i;

/** Recupera e valida lo SHA dell'ultimo commit del branch `main` del repository upstream. */
async function fetchLatestCommitSha(): Promise<string> {
  const commitUrl = new URL(
    `/repos/${UPSTREAM_REPO_OWNER}/${UPSTREAM_REPO_NAME}/commits/${UPSTREAM_REPO_BRANCH}`,
    GITHUB_API_ORIGIN
  );
  if (commitUrl.origin !== GITHUB_API_ORIGIN || commitUrl.protocol !== 'https:') {
    throw new Error('Origine API GitHub non valida per il commit.');
  }

  const response = await fetch(commitUrl.toString(), {
    method: 'GET',
    redirect: 'error',
    headers: {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'angular-learning-hub-sync',
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`GitHub Commits API ha risposto con stato ${response.status}.`);
  }

  const payload = (await response.json()) as { sha?: unknown };
  if (typeof payload.sha !== 'string' || !COMMIT_SHA_REGEX.test(payload.sha)) {
    throw new Error('Commit SHA ricevuto da GitHub non valido.');
  }
  return payload.sha;
}

/**
 * Esegue la sincronizzazione completa dei file JSON del catalogo nella directory di destinazione,
 * rimuovendo eventuali file di sezione obsoleti.
 *
 * @param outputDir Directory di output (default: `<cwd>/data/catalog`).
 * @returns Il manifest validato e il numero totale di file JSON scritti (1 manifest + N sezioni).
 */
export async function syncCatalogJson(
  outputDir: string = path.resolve(process.cwd(), 'data', 'catalog')
): Promise<{ manifest: CatalogManifest; filesWritten: number }> {
  const gateway = new GitHubTreeGatewayAdapter();
  const [sourceCommitSha, treeItems] = await Promise.all([
    fetchLatestCommitSha(),
    gateway.fetchCourseTree(),
  ]);

  const catalog = buildCatalogFromTree(treeItems, SECTION_DIDACTIC_METADATA, UPSTREAM_REPO_URL);
  const generatedAt = new Date().toISOString();

  const validatedSectionFiles: Array<{ fileName: string; payload: CourseSectionFile }> = [];
  for (const section of catalog.sections) {
    const validated = parseCourseSectionFile({
      schemaVersion: CATALOG_SCHEMA_VERSION,
      generatedAt,
      sourceCommitSha,
      section,
    });
    validatedSectionFiles.push({
      fileName: `${section.id}.json`,
      payload: validated,
    });
  }

  const manifest = parseCatalogManifest({
    schemaVersion: CATALOG_SCHEMA_VERSION,
    courseTitle: catalog.courseTitle,
    repositoryUrl: UPSTREAM_REPO_URL,
    owner: UPSTREAM_REPO_OWNER,
    repo: UPSTREAM_REPO_NAME,
    branch: UPSTREAM_REPO_BRANCH,
    sourceCommitSha,
    generatedAt,
    totalSections: catalog.totalSections,
    totalFilesInFinalSnapshots: catalog.totalFilesInFinalSnapshots,
    sections: catalog.sections.map((section) => ({
      id: section.id,
      order: section.order,
      title: section.title,
      track: section.track,
      level: section.level,
      finalSnapshotName: section.finalSnapshotName,
      finalSnapshotPath: section.finalSnapshotPath,
      totalSnapshotsInRepo: section.totalSnapshotsInRepo,
      attachmentsCount: section.attachmentsCount,
      fileCount: section.fileCount,
      sectionFile: `sections/${section.id}.json`,
    })),
  });

  const sectionsDir = path.join(outputDir, 'sections');
  fs.mkdirSync(sectionsDir, { recursive: true });

  const expectedSectionFileNames = new Set(validatedSectionFiles.map((f) => f.fileName));
  for (const existing of fs.readdirSync(sectionsDir)) {
    if (existing.endsWith('.json') && !expectedSectionFileNames.has(existing)) {
      fs.unlinkSync(path.join(sectionsDir, existing));
    }
  }

  for (const entry of validatedSectionFiles) {
    const targetPath = path.join(sectionsDir, entry.fileName);
    fs.writeFileSync(targetPath, JSON.stringify(entry.payload, null, 2) + '\n', 'utf-8');
  }

  const manifestPath = path.join(outputDir, 'manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf-8');

  return {
    manifest,
    filesWritten: validatedSectionFiles.length + 1,
  };
}

if (require.main === module) {
  syncCatalogJson()
    .then(({ manifest, filesWritten }) => {
      console.log(
        `Catalogo JSON sincronizzato: ${filesWritten} file (${manifest.totalSections} sezioni, ${manifest.totalFilesInFinalSnapshots} file negli snapshot finali, commit ${manifest.sourceCommitSha.slice(0, 7)}).`
      );
    })
    .catch((err) => {
      console.error('Errore durante la sincronizzazione del catalogo JSON:', err);
      process.exitCode = 1;
    });
}
