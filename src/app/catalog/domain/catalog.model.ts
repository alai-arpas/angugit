export type CourseTrack =
  | 'Fondamenti'
  | 'Componenti & UI'
  | 'Architettura & Stato'
  | 'Dati, Form & Routing'
  | 'Performance & Produzione'
  | 'Backend NestJS & Zod';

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

export interface SourceFileContent {
  path: string;
  fileName: string;
  extension: string;
  language: string;
  sizeBytes: number;
  lineCount: number;
  content: string;
  githubUrl?: string;
}

export interface CatalogFilterCriteria {
  query: string;
  track: CourseTrack | 'Tutte';
}

export const COURSE_TRACKS: ReadonlyArray<CourseTrack | 'Tutte'> = [
  'Tutte',
  'Fondamenti',
  'Componenti & UI',
  'Architettura & Stato',
  'Dati, Form & Routing',
  'Performance & Produzione',
  'Backend NestJS & Zod',
];

export function filterCourseSections(
  sections: readonly CourseSection[],
  criteria: CatalogFilterCriteria
): CourseSection[] {
  const normalizedQuery = criteria.query.trim().toLowerCase();

  return sections.filter((section) => {
    if (criteria.track !== 'Tutte' && section.track !== criteria.track) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      section.id,
      section.title,
      section.summary,
      section.track,
      section.level,
      section.finalSnapshotName,
      ...section.keyConcepts,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function flattenFileTree(nodes: ReadonlyArray<RepoFolderNode | RepoFileEntry>): RepoFileEntry[] {
  const result: RepoFileEntry[] = [];
  for (const node of nodes) {
    if (node.kind === 'file') {
      result.push(node);
    } else {
      result.push(...flattenFileTree(node.children));
    }
  }
  return result;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}
