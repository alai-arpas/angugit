import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StudyDocsPort } from '../application/study-docs.port';
import { StudyDocDetail, StudyDocSummary } from '../domain/study-doc.model';

@Injectable({ providedIn: 'root' })
export class HttpStudyDocsRepository implements StudyDocsPort {
  private readonly http = inject(HttpClient);

  listDocs(): Observable<StudyDocSummary[]> {
    return this.http.get<StudyDocSummary[]>('/api/docs');
  }

  getDoc(slug: string): Observable<StudyDocDetail> {
    return this.http.get<StudyDocDetail>(`/api/docs/${encodeURIComponent(slug)}`);
  }
}
