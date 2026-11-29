import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SourceFileContent } from '../domain/catalog.model';
import { CATALOG_REPOSITORY_PORT } from './catalog.port';

@Injectable({ providedIn: 'root' })
export class ReadSourceFileUseCase {
  private readonly repository = inject(CATALOG_REPOSITORY_PORT);

  execute(repoPath: string): Observable<SourceFileContent> {
    return this.repository.getSourceFile(repoPath);
  }
}
