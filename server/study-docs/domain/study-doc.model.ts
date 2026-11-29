export type StudyDocCategory = 'Sezioni del Corso' | 'Guide Trasversali';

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

export interface StudyDocDetail extends StudyDocSummary {
  content: string;
}

export interface RawStudyDocFile {
  slug: string;
  repoPath: string;
  rawContent: string;
}

export type StudyDocErrorCode = 'INVALID_SLUG' | 'NOT_FOUND';

export interface StudyDocError {
  ok: false;
  code: StudyDocErrorCode;
  message: string;
}

export interface StudyDocDetailSuccess {
  ok: true;
  doc: StudyDocDetail;
}

export type StudyDocDetailResult = StudyDocDetailSuccess | StudyDocError;
