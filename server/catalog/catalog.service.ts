import { Injectable } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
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

@Injectable()
export class CatalogService {
  private readonly repoRoot = process.cwd();
  private cachedCatalog: CatalogResponseDto | null = null;

  getCatalog(): CatalogResponseDto {
    if (this.cachedCatalog) {
      return this.cachedCatalog;
    }

    const snapshotsBase = path.join(this.repoRoot, 'code-snapshots');
    const attachmentsBase = path.join(this.repoRoot, 'attachments');

    if (!fs.existsSync(snapshotsBase)) {
      return {
        courseTitle: 'Angular - The Complete Guide',
        repositoryUrl: 'https://github.com/alai-arpas/angular-complete-guide-course-resources',
        totalSections: 0,
        totalFilesInFinalSnapshots: 0,
        sections: [],
      };
    }

    const sectionDirs = fs
      .readdirSync(snapshotsBase, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
      .map((entry) => entry.name)
      .sort();

    const sections: CourseSectionDto[] = [];
    let totalFilesInFinalSnapshots = 0;

    for (const sectionId of sectionDirs) {
      const sectionPath = path.join(snapshotsBase, sectionId);
      const snapshotDirs = fs
        .readdirSync(sectionPath, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && !entry.name.startsWith('.'))
        .map((entry) => entry.name)
        .sort();

      const meta = SECTION_DIDACTIC_METADATA[sectionId];
      const finalSnapshotName = selectFinalSnapshotName(snapshotDirs, meta?.preferredFinalSnapshot);
      if (!finalSnapshotName) continue;

      const finalSnapshotAbs = path.join(sectionPath, finalSnapshotName);
      const finalSnapshotRel = `code-snapshots/${sectionId}/${finalSnapshotName}`;

      const flatFiles: RepoFileEntry[] = [];
      const tree = this.buildTree(finalSnapshotAbs, finalSnapshotRel, '', flatFiles);
      totalFilesInFinalSnapshots += flatFiles.length;

      const attachmentsDir = path.join(attachmentsBase, sectionId);
      let attachmentsCount = 0;
      if (fs.existsSync(attachmentsDir)) {
        attachmentsCount = fs
          .readdirSync(attachmentsDir)
          .filter((name) => !name.startsWith('.')).length;
      }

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
        fileTree: tree,
      });
    }

    sections.sort((a, b) => a.order - b.order);

    this.cachedCatalog = {
      courseTitle: 'Angular - The Complete Guide',
      repositoryUrl: 'https://github.com/alai-arpas/angular-complete-guide-course-resources',
      totalSections: sections.length,
      totalFilesInFinalSnapshots,
      sections,
    };

    return this.cachedCatalog;
  }

  private buildTree(
    dirAbs: string,
    snapshotRel: string,
    relPrefix: string,
    flatCollector: RepoFileEntry[]
  ): RepoFolderNode[] {
    const entries = fs.readdirSync(dirAbs, { withFileTypes: true });
    const folders: RepoFolderNode[] = [];
    const files: RepoFileEntry[] = [];

    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;

      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        const nextPrefix = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
        const subChildren = this.buildChildren(
          path.join(dirAbs, entry.name),
          snapshotRel,
          nextPrefix,
          flatCollector
        );
        if (subChildren.length > 0) {
          folders.push({
            name: entry.name,
            relativePath: nextPrefix,
            kind: 'folder',
            children: subChildren,
          });
        }
      } else if (entry.isFile()) {
        const fileEntry = this.toFileEntry(dirAbs, entry.name, snapshotRel, relPrefix);
        if (fileEntry) {
          files.push(fileEntry);
          flatCollector.push(fileEntry);
        }
      }
    }

    folders.sort((a, b) => {
      if (a.name === 'src') return -1;
      if (b.name === 'src') return 1;
      return a.name.localeCompare(b.name);
    });
    files.sort((a, b) => a.name.localeCompare(b.name));

    if (files.length > 0) {
      folders.push({
        name: 'Configurazione root',
        relativePath: '',
        kind: 'folder',
        children: files,
      });
    }

    return folders;
  }

  private buildChildren(
    dirAbs: string,
    snapshotRel: string,
    relPrefix: string,
    flatCollector: RepoFileEntry[]
  ): Array<RepoFolderNode | RepoFileEntry> {
    const entries = fs.readdirSync(dirAbs, { withFileTypes: true });
    const folders: RepoFolderNode[] = [];
    const files: RepoFileEntry[] = [];

    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;

      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        const nextPrefix = `${relPrefix}/${entry.name}`;
        const children = this.buildChildren(
          path.join(dirAbs, entry.name),
          snapshotRel,
          nextPrefix,
          flatCollector
        );
        if (children.length > 0) {
          folders.push({
            name: entry.name,
            relativePath: nextPrefix,
            kind: 'folder',
            children,
          });
        }
      } else if (entry.isFile()) {
        const fileEntry = this.toFileEntry(dirAbs, entry.name, snapshotRel, relPrefix);
        if (fileEntry) {
          files.push(fileEntry);
          flatCollector.push(fileEntry);
        }
      }
    }

    folders.sort((a, b) => a.name.localeCompare(b.name));
    files.sort((a, b) => a.name.localeCompare(b.name));

    return [...folders, ...files];
  }

  private toFileEntry(
    dirAbs: string,
    fileName: string,
    snapshotRel: string,
    relPrefix: string
  ): RepoFileEntry | null {
    if (SKIP_FILES.has(fileName) || fileName.endsWith('.spec.ts')) return null;
    const ext = path.extname(fileName).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) return null;

    const absPath = path.join(dirAbs, fileName);
    const stat = fs.statSync(absPath);
    const relativeToSnapshot = relPrefix ? `${relPrefix}/${fileName}` : fileName;

    return {
      name: fileName,
      repoPath: `${snapshotRel}/${relativeToSnapshot}`,
      relativeToSnapshot,
      extension: ext,
      sizeBytes: stat.size,
      kind: 'file',
    };
  }

  private pickHighlightedFiles(files: RepoFileEntry[]): RepoFileEntry[] {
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
      .sort((a, b) => priorityScore(b) - priorityScore(a) || a.relativeToSnapshot.localeCompare(b.relativeToSnapshot))
      .slice(0, 6);
  }
}
