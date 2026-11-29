import { Inject, Injectable } from '@nestjs/common';
import { StudyDocDetailResult } from '../domain/study-doc.model';
import { isValidStudyDocSlug, parseStudyDocDetail } from '../domain/study-doc.parser';
import { STUDY_DOC_REPOSITORY, StudyDocRepositoryPort } from './study-doc-repository.port';

@Injectable()
export class GetStudyDocBySlugUseCase {
  constructor(
    @Inject(STUDY_DOC_REPOSITORY)
    private readonly repository: StudyDocRepositoryPort
  ) {}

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
