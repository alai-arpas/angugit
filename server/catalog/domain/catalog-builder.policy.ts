/**
 * @file Policy pura di costruzione del catalogo del corso a partire dall'albero GitHub.
 * @boundedContext Catalog
 * @layer Domain (TypeScript puro, zero I/O e zero NestJS)
 *
 * Riusata sia dallo script CLI `sync:catalog` sia dal fallback live di
 * `GetCourseCatalogUseCase`, garantendo risultati identici in entrambi i flussi.
 */
import {
  ALLOWED_EXTENSIONS,
  extractPosixExtension,
} from '../../shared/domain/safe-repo-path.policy';
import {
  UPSTREAM_REPO_BRANCH,
  UPSTREAM_REPO_URL,
} from '../../source-access/domain/remote-source-url.policy';
import {
  CourseCatalog,
  CourseSection,
  CourseTreeItem,
  RepoFileEntry,
  RepoFolderNode,
  SectionDidacticMeta,
} from './catalog.model';

/** Cartelle di build o dipendenze sempre escluse dall'albero degli snapshot. */
const SKIP_DIRS = new Set(['node_modules', 'dist', '.angular', '.git', 'out-tsc', 'coverage']);
/** Lockfile esclusi per mantenere leggibile l'albero didattico. */
const SKIP_FILES = new Set(['package-lock.json', 'yarn.lock', 'pnpm-lock.yaml']);

interface MutableFolder {
  name: string;
  relativePath: string;
  folders: Map<string, MutableFolder>;
  files: RepoFileEntry[];
}

function encodeRepoPath(repoPath: string): string {
  return repoPath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

/**
 * Seleziona lo snapshot finale di una sezione dando priorità a `preferred`,
 * altrimenti allo snapshot con prefisso numerico maggiore (es. `36-localstorage`).
 *
 * @param snapshotNames Nomi delle sottocartelle presenti nella sezione.
 * @param preferred Eventuale snapshot finale esplicito indicato nei metadati didattici.
 * @returns Nome dello snapshot finale scelto oppure `null` se la lista è vuota.
 */
export function selectFinalSnapshotName(
  snapshotNames: readonly string[],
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

/**
 * Trasforma un elenco piatto di {@link RepoFileEntry} in un albero ordinato di cartelle,
 * posizionando `src/` in cima e raggruppando i file di root sotto `"Configurazione root"`.
 *
 * @param files File filtrati appartenenti allo snapshot finale di una sezione.
 */
export function buildFolderTree(files: readonly RepoFileEntry[]): RepoFolderNode[] {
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

/**
 * Seleziona fino a 6 file chiave sotto `src/` (bootstrap, routing, servizi, componenti)
 * da mettere in evidenza nella scheda della sezione.
 *
 * @param files Elenco completo dei file dello snapshot finale.
 */
export function pickHighlightedFiles(files: readonly RepoFileEntry[]): RepoFileEntry[] {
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

/**
 * Costruisce l'intero {@link CourseCatalog} aggregando gli snapshot finali,
 * gli allegati in `attachments/`, gli URL GitHub diretti e i metadati didattici.
 *
 * @param treeItems Elementi grezzi ricevuti dalla GitHub Trees API.
 * @param metadataBySection Dizionario dei metadati didattici indicizzati per `sectionId`.
 * @param repositoryUrl URL base del repository GitHub originale.
 */
export function buildCatalogFromTree(
  treeItems: readonly CourseTreeItem[],
  metadataBySection: Readonly<Record<string, SectionDidacticMeta>>,
  repositoryUrl: string = UPSTREAM_REPO_URL
): CourseCatalog {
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
      const ext = extractPosixExtension(fileName);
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
  const sections: CourseSection[] = [];
  let totalFilesInFinalSnapshots = 0;

  for (const sectionId of sectionIds) {
    const snapshotDirs = [...(snapshotsBySection.get(sectionId) ?? [])].sort();
    const meta = metadataBySection[sectionId];
    const finalSnapshotName = selectFinalSnapshotName(snapshotDirs, meta?.preferredFinalSnapshot);
    if (!finalSnapshotName) continue;

    const finalSnapshotRel = `code-snapshots/${sectionId}/${finalSnapshotName}`;
    const finalSnapshotGithubUrl = `${repositoryUrl}/tree/${UPSTREAM_REPO_BRANCH}/${encodeRepoPath(finalSnapshotRel)}`;
    const snapshotBlobs = blobsBySnapshot.get(`${sectionId}/${finalSnapshotName}`) ?? [];

    const flatFiles: RepoFileEntry[] = snapshotBlobs.map((blob) => {
      const parts = blob.relativePath.split('/');
      const fileName = parts[parts.length - 1];
      const repoPath = `${finalSnapshotRel}/${blob.relativePath}`;
      return {
        name: fileName,
        repoPath,
        relativeToSnapshot: blob.relativePath,
        extension: extractPosixExtension(fileName),
        sizeBytes: blob.sizeBytes,
        kind: 'file',
        githubUrl: `${repositoryUrl}/blob/${UPSTREAM_REPO_BRANCH}/${encodeRepoPath(repoPath)}`,
      };
    });

    const fileTree = buildFolderTree(flatFiles);
    totalFilesInFinalSnapshots += flatFiles.length;

    const attachments = [...(attachmentsBySection.get(sectionId) ?? [])].sort();
    const highlightedFiles = pickHighlightedFiles(flatFiles);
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
      finalSnapshotGithubUrl,
      totalSnapshotsInRepo: snapshotDirs.length,
      attachmentsCount: attachments.length,
      attachments,
      fileCount: flatFiles.length,
      highlightedFiles,
      fileTree,
    });
  }

  sections.sort((a, b) => a.order - b.order);

  return {
    courseTitle: 'Angular - The Complete Guide',
    repositoryUrl,
    totalSections: sections.length,
    totalFilesInFinalSnapshots,
    sections,
  };
}
