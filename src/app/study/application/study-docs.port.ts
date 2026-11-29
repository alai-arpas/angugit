import { InjectionToken } from '@angular/core';
import { Observable } from 'rxjs';
import { StudyDocDetail, StudyDocSummary } from '../domain/study-doc.model';

export interface StudyDocsPort {
  listDocs(): Observable<StudyDocSummary[]>;
  getDoc(slug: string): Observable<StudyDocDetail>;
}

export const STUDY_DOCS_PORT = new InjectionToken<StudyDocsPort>('STUDY_DOCS_PORT');
