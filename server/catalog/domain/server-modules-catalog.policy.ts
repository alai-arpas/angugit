/**
 * @file Policy pura che costruisce le sezioni navigabili del backend NestJS e degli schemi Zod.
 * @boundedContext Catalog
 * @layer Domain (TypeScript puro, zero I/O e zero NestJS)
 *
 * Trasforma l'elenco dei file locali di `server/` e `data/catalog/` in 4 sezioni
 * coerenti con {@link CourseSection}, esponibili direttamente nell'Esploratore.
 */
import { extractPosixExtension } from '../../shared/domain/safe-repo-path.policy';
import { buildFolderTree } from './catalog-builder.policy';
import { CourseSection, RepoFileEntry } from './catalog.model';

/** Descrittore minimale di un file locale indicizzato dallo scanner di infrastruttura. */
export interface LocalRepoFileItem {
  repoPath: string;
  sizeBytes: number;
}

interface ServerModuleBlueprint {
  id: string;
  order: number;
  title: string;
  level: 'Base' | 'Intermedio' | 'Avanzato';
  summary: string;
  keyConcepts: string[];
  studyDocSlug: string;
  moduleName: string;
  rootLabelPath: string;
  matches: (repoPath: string) => boolean;
  toRelative: (repoPath: string) => string;
  highlightPaths: readonly string[];
}

const SERVER_MODULE_BLUEPRINTS: readonly ServerModuleBlueprint[] = [
  {
    id: 'nestjs-catalog-zod',
    order: 101,
    title: 'NestJS BC 1 · Catalog, Schemi Zod & Catalogo JSON',
    level: 'Avanzato',
    summary:
      'Bounded Context Catalog: schemi Zod v4 nel Domain (manifest + 15 file sezione), policy pure di costruzione albero, Use Case con doppia sorgente (JSON primario + fallback GitHub) e CLI sync:catalog.',
    keyConcepts: [
      'Schemi Zod v4 (CatalogManifestSchema & z.lazy)',
      '16 file JSON strutturati in data/catalog/',
      'JsonCatalogRepositoryAdapter con realpathSync',
      'Fallback automatico su GitHubTreeGatewayAdapter',
      'Symbol Port (CATALOG_REPOSITORY / COURSE_TREE_GATEWAY)',
      'CLI di sincronizzazione npm run sync:catalog',
    ],
    studyDocSlug: 'nestjs-catalogo-json-zod',
    moduleName: 'server/catalog + data/catalog',
    rootLabelPath: 'server/catalog/ & data/catalog/',
    matches: (p) => p.startsWith('server/catalog/') || p.startsWith('data/catalog/'),
    toRelative: (p) => (p.startsWith('server/catalog/') ? p.slice('server/catalog/'.length) : p),
    highlightPaths: [
      'server/catalog/domain/catalog.schema.ts',
      'server/catalog/application/get-course-catalog.use-case.ts',
      'server/catalog/infrastructure/json-catalog-repository.adapter.ts',
      'server/catalog/domain/catalog-builder.policy.ts',
      'server/catalog/infrastructure/sync-catalog-json.cli.ts',
      'data/catalog/manifest.json',
    ],
  },
  {
    id: 'nestjs-study-docs',
    order: 102,
    title: 'NestJS BC 2 · Study Docs, Parser Markdown & Port',
    level: 'Intermedio',
    summary:
      'Bounded Context Study Docs: validazione slug kebab-case, estrazione front-matter YAML, stima del tempo di lettura nel Domain puro e scoperta dinamica dei file Markdown via FsStudyDocRepositoryAdapter.',
    keyConcepts: [
      'Parser puro YAML front-matter senza dipendenze NestJS',
      'Validazione slug e classificazione Guide vs Sezioni',
      'Port STUDY_DOC_REPOSITORY (Symbol DI)',
      'Use Case ListStudyDocs & GetStudyDocBySlug',
      'Discriminated Union (INVALID_SLUG / NOT_FOUND)',
      'Controller sottile GET /api/docs e /api/docs/:slug',
    ],
    studyDocSlug: 'nestjs-clean-architecture-layers',
    moduleName: 'server/study-docs',
    rootLabelPath: 'server/study-docs/',
    matches: (p) => p.startsWith('server/study-docs/'),
    toRelative: (p) => p.slice('server/study-docs/'.length),
    highlightPaths: [
      'server/study-docs/domain/study-doc.parser.ts',
      'server/study-docs/domain/study-doc.model.ts',
      'server/study-docs/application/get-study-doc-by-slug.use-case.ts',
      'server/study-docs/application/study-doc-repository.port.ts',
      'server/study-docs/infrastructure/fs-study-doc-repository.adapter.ts',
      'server/study-docs/presentation/study-docs.controller.ts',
    ],
  },
  {
    id: 'nestjs-source-access',
    order: 103,
    title: 'NestJS BC 3 · Source Access, Shared Kernel & Sicurezza',
    level: 'Avanzato',
    summary:
      'Bounded Context Source Access + Shared Kernel: policy SafeRepoPath condivisa, costruzione sicura URL GitHub Raw, confinamento locale realpathSync e instradamento locale/remoto in sola lettura.',
    keyConcepts: [
      'Shared Kernel: SafeRepoPath & allowlist directory/estensioni',
      'RemoteSourceUrlPolicy su origini HTTPS fisse GitHub',
      'Confinamento filesystem con fs.realpathSync anti-symlink',
      'ReadSourceFileUseCase con 2 Port (Local & Remote)',
      'Cache FIFO 200 file e limite 512 KB in lettura',
      'Mapping errori di dominio -> HTTP 400/403/404/413/502',
    ],
    studyDocSlug: 'nestjs-testing-sicurezza-ddd',
    moduleName: 'server/source-access + server/shared',
    rootLabelPath: 'server/source-access/ & server/shared/',
    matches: (p) => p.startsWith('server/source-access/') || p.startsWith('server/shared/'),
    toRelative: (p) =>
      p.startsWith('server/source-access/') ? p.slice('server/source-access/'.length) : p,
    highlightPaths: [
      'server/shared/domain/safe-repo-path.policy.ts',
      'server/source-access/domain/remote-source-url.policy.ts',
      'server/source-access/application/read-source-file.use-case.ts',
      'server/source-access/infrastructure/local-path-confinement.ts',
      'server/source-access/infrastructure/github-raw-file-reader.adapter.ts',
      'server/source-access/presentation/source-files.controller.ts',
    ],
  },
  {
    id: 'nestjs-core-bootstrap',
    order: 104,
    title: 'NestJS Core · Composition Root & Bootstrap Express',
    level: 'Base',
    summary:
      'Punto di ingresso del backend NestJS: AppModule come Composition Root pura dei 3 Bounded Context, main.ts con header di sicurezza, static serving del bundle Angular e fallback SPA.',
    keyConcepts: [
      'AppModule come Composition Root senza logica di business',
      'Bootstrap NestExpressApplication su porta 3000',
      'Header difensivi X-Content-Type-Options & Referrer-Policy',
      'Fallback SPA su index.html escludendo /api/*',
      'Compilazione server CommonJS (tsconfig.server.json)',
    ],
    studyDocSlug: 'architettura-nestjs-ddd',
    moduleName: 'server/ (root)',
    rootLabelPath: 'server/',
    matches: (p) => p.startsWith('server/') && !p.slice('server/'.length).includes('/'),
    toRelative: (p) => p.slice('server/'.length),
    highlightPaths: [
      'server/app.module.ts',
      'server/main.ts',
      'server/tsconfig.server.json',
    ],
  },
];

/**
 * Raggruppa i file locali di `server/` e `data/catalog/` nelle 4 sezioni
 * del track `'Backend NestJS & Zod'`, complete di file evidenziati e albero navigabile.
 *
 * @param files Elenco dei file locali scansionati da `server/` e `data/catalog/`.
 */
export function buildServerCatalogSections(
  files: readonly LocalRepoFileItem[]
): CourseSection[] {
  const sections: CourseSection[] = [];

  for (const blueprint of SERVER_MODULE_BLUEPRINTS) {
    const matched = files.filter((item) => blueprint.matches(item.repoPath));
    if (matched.length === 0) {
      continue;
    }

    const entries: RepoFileEntry[] = matched
      .map((item) => {
        const parts = item.repoPath.split('/');
        const name = parts[parts.length - 1];
        return {
          name,
          repoPath: item.repoPath,
          relativeToSnapshot: blueprint.toRelative(item.repoPath),
          extension: extractPosixExtension(name),
          sizeBytes: item.sizeBytes,
          kind: 'file' as const,
        };
      })
      .sort((a, b) => a.relativeToSnapshot.localeCompare(b.relativeToSnapshot));

    const entryByPath = new Map(entries.map((e) => [e.repoPath, e]));
    const highlightedFiles = blueprint.highlightPaths
      .map((repoPath) => entryByPath.get(repoPath))
      .filter((entry): entry is RepoFileEntry => Boolean(entry));

    const fileTree = buildFolderTree(entries);

    sections.push({
      id: blueprint.id,
      order: blueprint.order,
      title: blueprint.title,
      track: 'Backend NestJS & Zod',
      level: blueprint.level,
      summary: blueprint.summary,
      keyConcepts: blueprint.keyConcepts,
      studyDocSlug: blueprint.studyDocSlug,
      finalSnapshotName: blueprint.moduleName,
      finalSnapshotPath: blueprint.rootLabelPath,
      totalSnapshotsInRepo: 1,
      attachmentsCount: 0,
      fileCount: entries.length,
      highlightedFiles: highlightedFiles.length > 0 ? highlightedFiles : entries.slice(0, 6),
      fileTree,
    });
  }

  return sections;
}
