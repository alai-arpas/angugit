export type CourseTrack =
  | 'Fondamenti'
  | 'Componenti & UI'
  | 'Architettura & Stato'
  | 'Dati, Form & Routing'
  | 'Performance & Produzione';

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

export interface RepoFileEntry {
  name: string;
  repoPath: string;
  relativeToSnapshot: string;
  extension: string;
  sizeBytes: number;
  kind: 'file';
}

export interface RepoFolderNode {
  name: string;
  relativePath: string;
  kind: 'folder';
  children: Array<RepoFolderNode | RepoFileEntry>;
}

export interface CourseSection {
  id: string;
  order: number;
  title: string;
  track: CourseTrack;
  level: 'Base' | 'Intermedio' | 'Avanzato';
  summary: string;
  keyConcepts: string[];
  studyDocSlug: string;
  finalSnapshotName: string;
  finalSnapshotPath: string;
  totalSnapshotsInRepo: number;
  attachmentsCount: number;
  fileCount: number;
  highlightedFiles: RepoFileEntry[];
  fileTree: RepoFolderNode[];
}

export interface CourseCatalog {
  courseTitle: string;
  repositoryUrl: string;
  totalSections: number;
  totalFilesInFinalSnapshots: number;
  sections: CourseSection[];
}
