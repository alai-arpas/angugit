import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CatalogRepositoryPort } from '../application/catalog.port';
import { CourseCatalog, SourceFileContent } from '../domain/catalog.model';

@Injectable({ providedIn: 'root' })
export class HttpCatalogRepository implements CatalogRepositoryPort {
  private readonly http = inject(HttpClient);

  getCatalog(): Observable<CourseCatalog> {
    return this.http.get<CourseCatalog>('/api/catalog');
  }

  getSourceFile(repoPath: string): Observable<SourceFileContent> {
    const params = new HttpParams().set('path', repoPath);
    return this.http.get<SourceFileContent>('/api/files', { params });
  }
}
