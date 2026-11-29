import { RawStudyDocFile } from '../domain/study-doc.model';

export interface StudyDocRepositoryPort {
  findAllRaw(): Promise<readonly RawStudyDocFile[]>;
  findRawBySlug(slug: string): Promise<RawStudyDocFile | null>;
}

export const STUDY_DOC_REPOSITORY = Symbol('STUDY_DOC_REPOSITORY');
