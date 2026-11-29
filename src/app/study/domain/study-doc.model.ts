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
