import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StudyDocDetail, StudyDocSummary } from '../domain/study-doc.model';
import { STUDY_DOCS_PORT } from './study-docs.port';

@Injectable({ providedIn: 'root' })
export class LoadStudyDocsUseCase {
  private readonly port = inject(STUDY_DOCS_PORT);

  list(): Observable<StudyDocSummary[]> {
    return this.port.listDocs();
  }

  getBySlug(slug: string): Observable<StudyDocDetail> {
    return this.port.getDoc(slug);
  }
}
