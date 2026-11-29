/**
 * @file Use Case per elencare e ordinare tutte le schede di studio disponibili.
 * @boundedContext Study Docs
 * @layer Application (Use Case)
 */
import { Inject, Injectable } from '@nestjs/common';
import { StudyDocSummary } from '../domain/study-doc.model';
import { parseStudyDocSummary, sortStudyDocSummaries } from '../domain/study-doc.parser';
import { STUDY_DOC_REPOSITORY, StudyDocRepositoryPort } from './study-doc-repository.port';

/** Carica i documenti grezzi tramite {@link STUDY_DOC_REPOSITORY} e li converte in sommari ordinati. */
@Injectable()
export class ListStudyDocsUseCase {
  constructor(
    @Inject(STUDY_DOC_REPOSITORY)
    private readonly repository: StudyDocRepositoryPort
  ) {}

  /** Restituisce l'elenco ordinato di tutte le schede (`Sezioni del Corso` e `Guide Trasversali`). */
  async execute(): Promise<StudyDocSummary[]> {
    const rawFiles = await this.repository.findAllRaw();
    const summaries = rawFiles.map((file) => parseStudyDocSummary(file));
    return sortStudyDocSummaries(summaries);
  }
}
