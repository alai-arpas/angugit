import { Inject, Injectable } from '@nestjs/common';
import { StudyDocSummary } from '../domain/study-doc.model';
import { parseStudyDocSummary, sortStudyDocSummaries } from '../domain/study-doc.parser';
import { STUDY_DOC_REPOSITORY, StudyDocRepositoryPort } from './study-doc-repository.port';

@Injectable()
export class ListStudyDocsUseCase {
  constructor(
    @Inject(STUDY_DOC_REPOSITORY)
    private readonly repository: StudyDocRepositoryPort
  ) {}

  async execute(): Promise<StudyDocSummary[]> {
    const rawFiles = await this.repository.findAllRaw();
    const summaries = rawFiles.map((file) => parseStudyDocSummary(file));
    return sortStudyDocSummaries(summaries);
  }
}
