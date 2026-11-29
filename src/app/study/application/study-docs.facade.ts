import { computed, inject, Injectable, signal } from '@angular/core';
import { SafeHtml } from '@angular/platform-browser';
import { StudyDocDetail, StudyDocSummary } from '../domain/study-doc.model';
import { SafeMarkdownRendererService } from '../infrastructure/safe-markdown-renderer.service';
import { LoadStudyDocsUseCase } from './load-study-docs.use-case';

@Injectable({ providedIn: 'root' })
export class StudyDocsFacade {
  private readonly useCase = inject(LoadStudyDocsUseCase);
  private readonly markdownRenderer = inject(SafeMarkdownRendererService);

  private readonly docsState = signal<StudyDocSummary[]>([]);
  private readonly activeDocState = signal<StudyDocDetail | null>(null);
  private readonly renderedHtmlState = signal<SafeHtml | null>(null);
  private readonly loadingListState = signal<boolean>(false);
  private readonly loadingDocState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);
  private readonly searchState = signal<string>('');

  readonly docs = this.docsState.asReadonly();
  readonly activeDoc = this.activeDocState.asReadonly();
  readonly renderedHtml = this.renderedHtmlState.asReadonly();
  readonly isLoadingList = this.loadingListState.asReadonly();
  readonly isLoadingDoc = this.loadingDocState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly searchQuery = this.searchState.asReadonly();

  readonly filteredDocs = computed(() => {
    const q = this.searchState().trim().toLowerCase();
    if (!q) return this.docsState();
    return this.docsState().filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.subtitle.toLowerCase().includes(q) ||
        d.slug.toLowerCase().includes(q)
    );
  });

  readonly guideDocs = computed(() =>
    this.filteredDocs().filter((d) => d.category === 'Guide Trasversali')
  );

  readonly sectionDocs = computed(() =>
    this.filteredDocs().filter((d) => d.category === 'Sezioni del Corso')
  );

  loadIndex(initialSlug?: string): void {
    if (this.docsState().length > 0) {
      if (initialSlug && this.activeDocState()?.slug !== initialSlug) {
        this.selectDoc(initialSlug);
      }
      return;
    }

    this.loadingListState.set(true);
    this.errorState.set(null);

    this.useCase.list().subscribe({
      next: (list) => {
        this.docsState.set(list);
        this.loadingListState.set(false);
        const targetSlug = initialSlug ?? list[0]?.slug;
        if (targetSlug) {
          this.selectDoc(targetSlug);
        }
      },
      error: () => {
        this.errorState.set('Impossibile caricare l’indice delle schede di studio.');
        this.loadingListState.set(false);
      },
    });
  }

  selectDoc(slug: string): void {
    this.loadingDocState.set(true);
    this.errorState.set(null);

    this.useCase.getBySlug(slug).subscribe({
      next: (detail) => {
        this.activeDocState.set(detail);
        this.renderedHtmlState.set(this.markdownRenderer.render(detail.content));
        this.loadingDocState.set(false);
      },
      error: () => {
        this.errorState.set(`Impossibile caricare la scheda "${slug}".`);
        this.loadingDocState.set(false);
      },
    });
  }

  setSearch(query: string): void {
    this.searchState.set(query);
  }
}
