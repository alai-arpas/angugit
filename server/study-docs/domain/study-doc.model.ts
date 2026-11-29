/**
 * @file Modelli di dominio del Bounded Context `Study Docs`.
 * @boundedContext Study Docs
 * @layer Domain (TypeScript puro)
 */

/** Macro-categoria di navigazione nella sidebar delle Schede di Studio. */
export type StudyDocCategory = 'Sezioni del Corso' | 'Guide Trasversali';

/** Proiezione sintetica di una scheda Markdown usata nell'indice (`GET /api/docs`). */
export interface StudyDocSummary {
  slug: string;
  title: string;
  subtitle: string;
  category: StudyDocCategory;
  order: number;
  sectionId: string | null;
  repoPath: string;
  readingMinutes: number;
}

/** Scheda di studio completa comprensiva del corpo Markdown privo di front-matter YAML. */
export interface StudyDocDetail extends StudyDocSummary {
  content: string;
}

/** Documento grezzo letto dalla sorgente di persistenza prima del parsing di dominio. */
export interface RawStudyDocFile {
  slug: string;
  repoPath: string;
  rawContent: string;
}

/** Codici di errore semantici di dominio per il recupero di una scheda per slug. */
export type StudyDocErrorCode = 'INVALID_SLUG' | 'NOT_FOUND';

/** Esito negativo tipizzato restituito dagli Use Case senza dipendere da eccezioni HTTP. */
export interface StudyDocError {
  ok: false;
  code: StudyDocErrorCode;
  message: string;
}

/** Esito positivo contenente il dettaglio completo della scheda di studio. */
export interface StudyDocDetailSuccess {
  ok: true;
  doc: StudyDocDetail;
}

/** Discriminated union restituita da {@link GetStudyDocBySlugUseCase}. */
export type StudyDocDetailResult = StudyDocDetailSuccess | StudyDocError;
