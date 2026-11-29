import type { CourseSection, RepoFileEntry, RepoFolderNode } from './catalog.schema';
import type { CourseTrackSchema } from './catalog.schema';
import type { z } from 'zod';

export type CourseTrack = z.infer<typeof CourseTrackSchema>;

export type { CourseSection, RepoFileEntry, RepoFolderNode };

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

export interface CourseTreeItem {
  path: string;
  type: 'blob' | 'tree' | string;
  size?: number;
}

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
