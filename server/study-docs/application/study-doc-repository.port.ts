/**
 * @file Port di persistenza per leggere i file Markdown delle schede di studio.
 * @boundedContext Study Docs
 * @layer Application (Port / Inversione delle Dipendenze)
 */
import { RawStudyDocFile } from '../domain/study-doc.model';

/** Contratto astratto per recuperare le schede di studio grezze indipendentemente dallo storage. */
export interface StudyDocRepositoryPort {
  /** Restituisce tutti i documenti Markdown disponibili in formato grezzo. */
  findAllRaw(): Promise<readonly RawStudyDocFile[]>;
  /** Cerca un singolo documento grezzo per `slug`, restituendo `null` se inesistente. */
  findRawBySlug(slug: string): Promise<RawStudyDocFile | null>;
}

/** Token DI univoco (`Symbol`) per iniettare {@link StudyDocRepositoryPort} in NestJS. */
export const STUDY_DOC_REPOSITORY = Symbol('STUDY_DOC_REPOSITORY');
