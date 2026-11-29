/**
 * @file Schemi Zod v4 e invarianti del catalogo JSON strutturato (`data/catalog/`).
 * @boundedContext Catalog
 * @layer Domain (TypeScript puro)
 *
 * Usati sia in fase di scrittura dallo script `sync:catalog` sia in lettura da
 * `JsonCatalogRepositoryAdapter` per garantire che percorsi, URL GitHub e versioni
 * dello schema rispettino le regole del dominio.
 */
import { z } from 'zod';
import {
  UPSTREAM_REPO_BRANCH,
  UPSTREAM_REPO_NAME,
  UPSTREAM_REPO_OWNER,
  UPSTREAM_REPO_URL,
} from '../../source-access/domain/remote-source-url.policy';

/** Versione corrente del formato JSON dei file `manifest.json` e `sections/*.json`. */
export const CATALOG_SCHEMA_VERSION = 1 as const;

/** Schema Zod delle aree tematiche del corso e dell'architettura backend. */
export const CourseTrackSchema = z.enum([
  'Fondamenti',
  'Componenti & UI',
  'Architettura & Stato',
  'Dati, Form & Routing',
  'Performance & Produzione',
  'Backend NestJS & Zod',
]);

/** Schema Zod del livello di difficoltà di una sezione. */
export const CourseLevelSchema = z.enum(['Base', 'Intermedio', 'Avanzato']);

const SAFE_SECTION_ID_REGEX = /^[a-z0-9-]+$/;
const SAFE_SECTION_FILE_REGEX = /^sections\/[a-z0-9-]+\.json$/;
const GITHUB_BLOB_PREFIX = `${UPSTREAM_REPO_URL}/blob/${UPSTREAM_REPO_BRANCH}/`;
const GITHUB_TREE_PREFIX = `${UPSTREAM_REPO_URL}/tree/${UPSTREAM_REPO_BRANCH}/`;

/** Schema di una singola voce file all'interno di uno snapshot finale. */
export const RepoFileEntrySchema = z.object({
  name: z.string().min(1),
  repoPath: z
    .string()
    .min(1)
    .refine((p) => p.startsWith('code-snapshots/') && !p.includes('..'), {
      message: 'repoPath deve iniziare con code-snapshots/ senza attraversamenti',
    }),
  relativeToSnapshot: z
    .string()
    .min(1)
    .refine((p) => !p.startsWith('/') && !p.includes('..'), {
      message: 'relativeToSnapshot non valido',
    }),
  extension: z.string().regex(/^\.[a-z0-9]+$/),
  sizeBytes: z.number().int().nonnegative(),
  kind: z.literal('file'),
  githubUrl: z
    .string()
    .refine((u) => u.startsWith(GITHUB_BLOB_PREFIX), {
      message: 'githubUrl deve puntare al repository originale su GitHub',
    })
    .optional(),
});

export type RepoFileEntry = z.infer<typeof RepoFileEntrySchema>;

/** Nodo cartella ricorsivo nell'albero file dello snapshot finale. */
export interface RepoFolderNode {
  name: string;
  relativePath: string;
  kind: 'folder';
  children: Array<RepoFolderNode | RepoFileEntry>;
}

/** Schema Zod ricorsivo (`z.lazy`) per l'albero gerarchico delle cartelle di una sezione. */
export const RepoFolderNodeSchema: z.ZodType<RepoFolderNode> = z.lazy(() =>
  z.object({
    name: z.string().min(1),
    relativePath: z.string(),
    kind: z.literal('folder'),
    children: z.array(z.union([RepoFolderNodeSchema, RepoFileEntrySchema])),
  })
);

/** Schema Zod completo di una sezione didattica con il solo snapshot finale. */
export const CourseSectionSchema = z.object({
  id: z.string().regex(SAFE_SECTION_ID_REGEX),
  order: z.number().int().positive(),
  title: z.string().min(1),
  track: CourseTrackSchema,
  level: CourseLevelSchema,
  summary: z.string().min(1),
  keyConcepts: z.array(z.string().min(1)),
  studyDocSlug: z.string().regex(SAFE_SECTION_ID_REGEX),
  finalSnapshotName: z.string().min(1),
  finalSnapshotPath: z
    .string()
    .refine((p) => p.startsWith('code-snapshots/') && !p.includes('..'), {
      message: 'finalSnapshotPath non valido',
    }),
  finalSnapshotGithubUrl: z
    .string()
    .refine((u) => u.startsWith(GITHUB_TREE_PREFIX), {
      message: 'finalSnapshotGithubUrl deve puntare al repository originale su GitHub',
    })
    .optional(),
  totalSnapshotsInRepo: z.number().int().positive(),
  attachmentsCount: z.number().int().nonnegative(),
  attachments: z.array(z.string().min(1)).optional(),
  fileCount: z.number().int().nonnegative(),
  highlightedFiles: z.array(RepoFileEntrySchema),
  fileTree: z.array(RepoFolderNodeSchema),
});

export type CourseSection = z.infer<typeof CourseSectionSchema>;

/** Schema del singolo file JSON per sezione (`data/catalog/sections/<id>.json`). */
export const CourseSectionFileSchema = z.object({
  schemaVersion: z.literal(CATALOG_SCHEMA_VERSION),
  generatedAt: z.string().min(1),
  sourceCommitSha: z.string().min(7),
  section: CourseSectionSchema,
});

export type CourseSectionFile = z.infer<typeof CourseSectionFileSchema>;

/** Riferimento sintetico a una sezione presente nell'indice `manifest.json`. */
export const CatalogManifestSectionRefSchema = z.object({
  id: z.string().regex(SAFE_SECTION_ID_REGEX),
  order: z.number().int().positive(),
  title: z.string().min(1),
  track: CourseTrackSchema,
  level: CourseLevelSchema,
  finalSnapshotName: z.string().min(1),
  finalSnapshotPath: z.string().startsWith('code-snapshots/'),
  totalSnapshotsInRepo: z.number().int().positive(),
  attachmentsCount: z.number().int().nonnegative(),
  fileCount: z.number().int().nonnegative(),
  sectionFile: z.string().regex(SAFE_SECTION_FILE_REGEX),
});

export type CatalogManifestSectionRef = z.infer<typeof CatalogManifestSectionRefSchema>;

/** Schema del file indice principale (`data/catalog/manifest.json`). */
export const CatalogManifestSchema = z.object({
  schemaVersion: z.literal(CATALOG_SCHEMA_VERSION),
  courseTitle: z.string().min(1),
  repositoryUrl: z.literal(UPSTREAM_REPO_URL),
  owner: z.literal(UPSTREAM_REPO_OWNER),
  repo: z.literal(UPSTREAM_REPO_NAME),
  branch: z.literal(UPSTREAM_REPO_BRANCH),
  sourceCommitSha: z.string().min(7),
  generatedAt: z.string().min(1),
  totalSections: z.number().int().nonnegative(),
  totalFilesInFinalSnapshots: z.number().int().nonnegative(),
  sections: z.array(CatalogManifestSectionRefSchema),
});

export type CatalogManifest = z.infer<typeof CatalogManifestSchema>;

/**
 * Valida e restituisce un payload `manifest.json` conforme a {@link CatalogManifestSchema}.
 *
 * @param raw Oggetto JSON non fidato letto da disco o appena costruito.
 * @throws {z.ZodError} Se lo schema, gli URL o i percorsi violano gli invarianti.
 */
export function parseCatalogManifest(raw: unknown): CatalogManifest {
  return CatalogManifestSchema.parse(raw);
}

/**
 * Valida e restituisce il payload di un file `sections/<id>.json` conforme a {@link CourseSectionFileSchema}.
 *
 * @param raw Oggetto JSON non fidato letto da disco o appena costruito.
 * @throws {z.ZodError} Se la sezione contiene percorsi o URL non ammessi.
 */
export function parseCourseSectionFile(raw: unknown): CourseSectionFile {
  return CourseSectionFileSchema.parse(raw);
}
