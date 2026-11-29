/**
 * @file Use Case per recuperare il dettaglio di una singola scheda di studio tramite slug.
 * @boundedContext Study Docs
 * @layer Application (Use Case)
 */
import { Inject, Injectable } from '@nestjs/common';
import { StudyDocDetailResult } from '../domain/study-doc.model';
import { isValidStudyDocSlug, parseStudyDocDetail } from '../domain/study-doc.parser';
import { STUDY_DOC_REPOSITORY, StudyDocRepositoryPort } from './study-doc-repository.port';

/** Valida lo slug con la policy di dominio e restituisce una {@link StudyDocDetailResult} tipizzata. */
@Injectable()
export class GetStudyDocBySlugUseCase {
  constructor(
    @Inject(STUDY_DOC_REPOSITORY)
    private readonly repository: StudyDocRepositoryPort
  ) {}

  /**
   * Recupera e fa il parsing di una scheda Markdown.
   *
   * @param slug Identificativo kebab-case della scheda richiesta.
   * @returns `{ ok: true, doc }` oppure `{ ok: false, code: 'INVALID_SLUG' | 'NOT_FOUND', message }`.
   */
  async execute(slug: string): Promise<StudyDocDetailResult> {
    if (!isValidStudyDocSlug(slug)) {
      return {
        ok: false,
        code: 'INVALID_SLUG',
        message: 'Slug documento non valido.',
      };
    }

    const rawFile = await this.repository.findRawBySlug(slug);
    if (!rawFile) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: 'Scheda di studio non trovata.',
      };
    }

    return {
      ok: true,
      doc: parseStudyDocDetail(rawFile),
    };
  }
}
