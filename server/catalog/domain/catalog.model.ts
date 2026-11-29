/**
 * @file Modelli di dominio del Bounded Context `Catalog`.
 * @boundedContext Catalog
 * @layer Domain (TypeScript puro)
 *
 * Riesporta i tipi inferiti dagli schemi Zod ({@link CourseSection}, {@link RepoFileEntry},
 * {@link RepoFolderNode}) garantendo una singola fonte di verità tra tipi statici e validazione runtime.
 */
import type { CourseSection, RepoFileEntry, RepoFolderNode } from './catalog.schema';
import type { CourseTrackSchema } from './catalog.schema';
import type { z } from 'zod';

/** Area tematica didattica del corso Angular. */
export type CourseTrack = z.infer<typeof CourseTrackSchema>;

export type { CourseSection, RepoFileEntry, RepoFolderNode };

/** Metadati didattici statici associati a una sezione del repository del corso. */
export interface SectionDidacticMeta {
  id: string;
  order: number;
  title: string;
  track: CourseTrack;
  level: 'Base' | 'Intermedio' | 'Avanzato';
  summary: string;
  keyConcepts: string[];
  studyDocSlug: string;
  preferredFinalSnapshot?: string;
}

/** Elemento grezzo restituito dalla GitHub Git Trees API (`blob` o `tree`). */
export interface CourseTreeItem {
  path: string;
  type: 'blob' | 'tree' | string;
  size?: number;
}

/**
 * Aggregato principale del catalogo del corso esposto da `GET /api/catalog`.
 * Include i metadati di tracciabilità (`sourceCommitSha`, `generatedAt`, `dataSource`).
 */
export interface CourseCatalog {
  courseTitle: string;
  repositoryUrl: string;
  totalSections: number;
  totalFilesInFinalSnapshots: number;
  sourceCommitSha?: string;
  generatedAt?: string;
  dataSource?: 'json-catalog' | 'github-live';
  sections: CourseSection[];
}
