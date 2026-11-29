import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { CourseCatalog, SourceFileContent } from '../domain/catalog.model';

export interface CatalogRepositoryPort {
  getCatalog(): Observable<CourseCatalog>;
  getSourceFile(repoPath: string): Observable<SourceFileContent>;
}

export const CATALOG_REPOSITORY_PORT = new InjectionToken<CatalogRepositoryPort>(
  'CATALOG_REPOSITORY_PORT'
);
