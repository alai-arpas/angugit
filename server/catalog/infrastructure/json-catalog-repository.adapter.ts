import { Injectable } from '@nestjs/common';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { CatalogRepositoryPort } from '../application/catalog-repository.port';
import { CourseCatalog, CourseSection } from '../domain/catalog.model';
import { parseCatalogManifest, parseCourseSectionFile } from '../domain/catalog.schema';

@Injectable()
export class JsonCatalogRepositoryAdapter implements CatalogRepositoryPort {
  private readonly catalogDir: string;
  private cachedCatalog: CourseCatalog | null = null;

  constructor() {
    this.catalogDir = path.resolve(process.cwd(), 'data', 'catalog');
  }

  static createForDirectory(catalogDir: string): JsonCatalogRepositoryAdapter {
    const adapter = new JsonCatalogRepositoryAdapter();
    (adapter as unknown as { catalogDir: string }).catalogDir = path.resolve(catalogDir);
    return adapter;
  }

  async loadCatalog(): Promise<CourseCatalog | null> {
    if (this.cachedCatalog) {
      return this.cachedCatalog;
    }

    const manifestPath = path.join(this.catalogDir, 'manifest.json');
    if (!fs.existsSync(manifestPath)) {
      return null;
    }

    const realCatalogDir = fs.realpathSync(this.catalogDir);
    const realManifestPath = fs.realpathSync(manifestPath);
    if (realManifestPath !== path.join(realCatalogDir, 'manifest.json')) {
      throw new Error('Percorso manifest.json non consentito.');
    }

    const sectionsDirPath = path.join(realCatalogDir, 'sections');
    if (!fs.existsSync(sectionsDirPath)) {
      throw new Error('Cartella sections del catalogo JSON mancante.');
    }
    const realSectionsDir = fs.realpathSync(sectionsDirPath);
    if (!realSectionsDir.startsWith(realCatalogDir + path.sep)) {
      throw new Error('Percorso cartella sections non consentito.');
    }

    const manifestRaw: unknown = JSON.parse(fs.readFileSync(realManifestPath, 'utf-8'));
    const manifest = parseCatalogManifest(manifestRaw);

    const sections: CourseSection[] = [];
    const seenIds = new Set<string>();

    for (const ref of manifest.sections) {
      if (seenIds.has(ref.id)) {
        throw new Error(`Sezione duplicata nel manifest: ${ref.id}`);
      }
      seenIds.add(ref.id);

      const candidatePath = path.resolve(realCatalogDir, ref.sectionFile);
      if (!candidatePath.startsWith(realSectionsDir + path.sep)) {
        throw new Error(`Percorso file sezione fuori perimetro: ${ref.sectionFile}`);
      }

      const realSectionPath = fs.realpathSync(candidatePath);
      if (!realSectionPath.startsWith(realSectionsDir + path.sep)) {
        throw new Error(`Symlink sezione non consentito: ${ref.sectionFile}`);
      }

      const sectionRaw: unknown = JSON.parse(fs.readFileSync(realSectionPath, 'utf-8'));
      const sectionFile = parseCourseSectionFile(sectionRaw);

      if (sectionFile.section.id !== ref.id) {
        throw new Error(
          `Incoerenza tra manifest (${ref.id}) e file sezione (${sectionFile.section.id}).`
        );
      }

      sections.push(sectionFile.section);
    }

    sections.sort((a, b) => a.order - b.order);

    const totalFilesInFinalSnapshots = sections.reduce((sum, s) => sum + s.fileCount, 0);

    this.cachedCatalog = {
      courseTitle: manifest.courseTitle,
      repositoryUrl: manifest.repositoryUrl,
      totalSections: sections.length,
      totalFilesInFinalSnapshots,
      sourceCommitSha: manifest.sourceCommitSha,
      generatedAt: manifest.generatedAt,
      dataSource: 'json-catalog',
      sections,
    };

    return this.cachedCatalog;
  }
}
