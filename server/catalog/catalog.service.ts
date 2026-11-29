import { Inject, Injectable } from '@nestjs/common';
import * as path from 'node:path';
import {
  GithubCourseSourceService,
  GitHubTreeItem,
  UPSTREAM_REPO_URL,
} from '../github/github-course-source.service';
import { ALLOWED_EXTENSIONS } from '../security/file-confinement.guard';
import { CourseTrack, SECTION_DIDACTIC_METADATA } from './catalog.metadata';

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

export interface CourseSectionDto {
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

export interface CatalogResponseDto {
  courseTitle: string;
  repositoryUrl: string;
  totalSections: number;
  totalFilesInFinalSnapshots: number;
  sections: CourseSectionDto[];
}

const SKIP_DIRS = new Set(['node_modules', 'dist', '.angular', '.git', 'out-tsc', 'coverage']);
const SKIP_FILES = new Set(['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml']);
const CATALOG_CACHE_TTL_MS = 60 * 60 * 1000;

export function selectFinalSnapshotName(
  snapshotNames: string[],
  preferred?: string
): string | null {
  if (snapshotNames.length === 0) return null;
  if (preferred && snapshotNames.includes(preferred)) {
    return preferred;
  }
  const numbered = snapshotNames
    .map((name) => {
      const match = /^(\d+)-/.exec(name);
      return match ? { name, num: Number.parseInt(match[1], 10) } : null;
    })
    .filter((entry): entry is { name: string; num: number } => entry !== null)
    .sort((a, b) => a.num - b.num || a.name.localeCompare(b.name));

  if (numbered.length > 0) {
    return numbered[numbered.length - 1].name;
  }
  return [...snapshotNames].sort()[snapshotNames.length - 1];
}

interface MutableFolder {
  name: string;
  relativePath: string;
  folders: Map<string, MutableFolder>;
  files: RepoFileEntry[];
}

@Injectable()
export class CatalogService {
  private cachedCatalog: { data: CatalogResponseDto; expiresAt: number } | null = null;

  constructor(
    @Inject(GithubCourseSourceService)
    private readonly githubSource: GithubCourseSourceService
  ) {}

  async getCatalog(): Promise<CatalogResponseDto> {
    if (this.cachedCatalog && this.cachedCatalog.expiresAt > Date.now()) {
      return this.cachedCatalog.data;
    }

    const treeItems = await this.githubSource.fetchRepositoryTree();
    const catalog = this.buildCatalogFromTree(treeItems);
    this.cachedCatalog = {
      data: catalog,
      expiresAt: Date.now() + CATALOG_CACHE_TTL_MS,
    };
    return catalog;
  }

  private buildCatalogFromTree(treeItems: readonly GitHubTreeItem[]): CatalogResponseDto {
    const snapshotsBySection = new Map<string, Set<string>>();
    const attachmentsBySection = new Map<string, Set<string>>();
    const blobsBySnapshot = new Map<string, Array<{ relativePath: string; sizeBytes: number }>>();

    for (const item of treeItems) {
      if (!item.path) continue;

      if (item.path.startsWith('attachments/')) {
        const parts = item.path.split('/');
        if (parts.length >= 3 && !parts[1].startsWith('.') && !parts[2].startsWith('.')) {
          const sectionId = parts[1];
          const topAttachment = parts[2];
          let set = attachmentsBySection.get(sectionId);
          if (!set) {
            set = new Set<string>();
            attachmentsBySection.set(sectionId, set);
          }
          set.add(topAttachment);
        }
        continue;
      }

      if (!item.path.startsWith('code-snapshots/')) {
        continue;
      }

      const parts = item.path.split('/');
      if (parts.length < 3) continue;

      const sectionId = parts[1];
      const snapshotName = parts[2];
      if (!sectionId || sectionId.startsWith('.') || !snapshotName || snapshotName.startsWith('.')) {
        continue;
      }

      let snapSet = snapshotsBySection.get(sectionId);
      if (!snapSet) {
        snapSet = new Set<string>();
        snapshotsBySection.set(sectionId, snapSet);
      }
      snapSet.add(snapshotName);

      if (item.type === 'blob' && parts.length >= 4) {
        const relativeParts = parts.slice(3);
        const fileName = relativeParts[relativeParts.length - 1];
        if (
          relativeParts.some((seg) => seg.startsWith('.') || SKIP_DIRS.has(seg)) ||
          SKIP_FILES.has(fileName) ||
          fileName.endsWith('.spec.ts')
        ) {
          continue;
        }
        const ext = path.extname(fileName).toLowerCase();
        if (!ALLOWED_EXTENSIONS.has(ext)) {
          continue;
        }

        const key = `${sectionId}/${snapshotName}`;
        let list = blobsBySnapshot.get(key);
        if (!list) {
          list = [];
          blobsBySnapshot.set(key, list);
        }
        list.push({
          relativePath: relativeParts.join('/'),
          sizeBytes: typeof item.size === 'number' ? item.size : 0,
        });
      }
    }

    const sectionIds = [...snapshotsBySection.keys()].sort();
    const sections: CourseSectionDto[] = [];
    let totalFilesInFinalSnapshots = 0;

    for (const sectionId of sectionIds) {
      const snapshotDirs = [...(snapshotsBySection.get(sectionId) ?? [])].sort();
      const meta = SECTION_DIDACTIC_METADATA[sectionId];
      const finalSnapshotName = selectFinalSnapshotName(snapshotDirs, meta?.preferredFinalSnapshot);
      if (!finalSnapshotName) continue;

      const finalSnapshotRel = `code-snapshots/${sectionId}/${finalSnapshotName}`;
      const snapshotBlobs = blobsBySnapshot.get(`${sectionId}/${finalSnapshotName}`) ?? [];

      const flatFiles: RepoFileEntry[] = snapshotBlobs.map((blob) => {
        const fileName = path.posix.basename(blob.relativePath);
        return {
          name: fileName,
          repoPath: `${finalSnapshotRel}/${blob.relativePath}`,
          relativeToSnapshot: blob.relativePath,
          extension: path.extname(fileName).toLowerCase(),
          sizeBytes: blob.sizeBytes,
          kind: 'file',
        };
      });

      const fileTree = this.buildFolderTree(flatFiles);
      totalFilesInFinalSnapshots += flatFiles.length;

      const attachmentsCount = attachmentsBySection.get(sectionId)?.size ?? 0;
      const highlightedFiles = this.pickHighlightedFiles(flatFiles);
      const fallbackOrder = Number.parseInt(sectionId.slice(0, 2), 10) || 99;

      sections.push({
        id: sectionId,
        order: meta?.order ?? fallbackOrder,
        title: meta?.title ?? sectionId,
        track: meta?.track ?? 'Fondamenti',
        level: meta?.level ?? 'Intermedio',
        summary: meta?.summary ?? `Snapshot finale della sezione ${sectionId}.`,
        keyConcepts: meta?.keyConcepts ?? [],
        studyDocSlug: meta?.studyDocSlug ?? sectionId,
        finalSnapshotName,
        finalSnapshotPath: finalSnapshotRel,
        totalSnapshotsInRepo: snapshotDirs.length,
        attachmentsCount,
        fileCount: flatFiles.length,
        highlightedFiles,
        fileTree,
      });
    }

    sections.sort((a, b) => a.order - b.order);

    return {
      courseTitle: 'Angular - The Complete Guide',
      repositoryUrl: UPSTREAM_REPO_URL,
      totalSections: sections.length,
      totalFilesInFinalSnapshots,
      sections,
    };
  }

  private buildFolderTree(files: readonly RepoFileEntry[]): RepoFolderNode[] {
    const root: MutableFolder = {
      name: '',
      relativePath: '',
      folders: new Map(),
      files: [],
    };

    for (const file of files) {
      const segments = file.relativeToSnapshot.split('/');
      let current = root;
      for (let i = 0; i < segments.length - 1; i++) {
        const folderName = segments[i];
        let next = current.folders.get(folderName);
        if (!next) {
          next = {
            name: folderName,
            relativePath: current.relativePath
              ? `${current.relativePath}/${folderName}`
              : folderName,
            folders: new Map(),
            files: [],
          };
          current.folders.set(folderName, next);
        }
        current = next;
      }
      current.files.push(file);
    }

    const toChildren = (folder: MutableFolder): Array<RepoFolderNode | RepoFileEntry> => {
      const childFolders = [...folder.folders.values()]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((sub) => ({
          name: sub.name,
          relativePath: sub.relativePath,
          kind: 'folder' as const,
          children: toChildren(sub),
        }))
        .filter((sub) => sub.children.length > 0);

      const childFiles = [...folder.files].sort((a, b) => a.name.localeCompare(b.name));
      return [...childFolders, ...childFiles];
    };

    const topFolders: RepoFolderNode[] = [...root.folders.values()]
      .sort((a, b) => {
        if (a.name === 'src') return -1;
        if (b.name === 'src') return 1;
        return a.name.localeCompare(b.name);
      })
      .map((sub) => ({
        name: sub.name,
        relativePath: sub.relativePath,
        kind: 'folder' as const,
        children: toChildren(sub),
      }))
      .filter((sub) => sub.children.length > 0);

    if (root.files.length > 0) {
      topFolders.push({
        name: 'Configurazione root',
        relativePath: '',
        kind: 'folder',
        children: [...root.files].sort((a, b) => a.name.localeCompare(b.name)),
      });
    }

    return topFolders;
  }

  private pickHighlightedFiles(files: readonly RepoFileEntry[]): RepoFileEntry[] {
    const priorityScore = (f: RepoFileEntry): number => {
      const p = f.relativeToSnapshot;
      if (p.endsWith('main.ts')) return 100;
      if (p.endsWith('app.config.ts') || p.endsWith('app.routes.ts')) return 95;
      if (p.endsWith('app.component.ts')) return 90;
      if (p.includes('.service.ts') || p.includes('.directive.ts') || p.includes('.pipe.ts'))
        return 85;
      if (p.endsWith('.routes.ts') || p.endsWith('app.module.ts')) return 80;
      if (p.startsWith('src/app/') && p.endsWith('.component.ts')) return 70;
      if (p.startsWith('src/app/') && p.endsWith('.component.html')) return 55;
      return 10;
    };

    return [...files]
      .filter((f) => f.relativeToSnapshot.startsWith('src/'))
      .sort(
        (a, b) =>
          priorityScore(b) - priorityScore(a) ||
          a.relativeToSnapshot.localeCompare(b.relativeToSnapshot)
      )
      .slice(0, 6);
  }
}
