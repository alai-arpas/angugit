import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CourseCatalog } from '../domain/catalog.model';
import { CATALOG_REPOSITORY_PORT } from './catalog.port';

@Injectable({ providedIn: 'root' })
export class LoadCatalogUseCase {
  private readonly repository = inject(CATALOG_REPOSITORY_PORT);

  execute(): Observable<CourseCatalog> {
    return this.repository.getCatalog();
  }
}
