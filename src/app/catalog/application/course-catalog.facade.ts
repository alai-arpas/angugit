import { computed, inject, Injectable, signal } from '@angular/core';
import {
  COURSE_TRACKS,
  CourseCatalog,
  CourseSection,
  CourseTrack,
  filterCourseSections,
} from '../domain/catalog.model';
import { LoadCatalogUseCase } from './load-catalog.use-case';

@Injectable({ providedIn: 'root' })
export class CourseCatalogFacade {
  private readonly loadCatalogUseCase = inject(LoadCatalogUseCase);

  private readonly catalogState = signal<CourseCatalog | null>(null);
  private readonly loadingState = signal<boolean>(false);
  private readonly errorState = signal<string | null>(null);
  private readonly queryState = signal<string>('');
  private readonly trackState = signal<CourseTrack | 'Tutte'>('Tutte');
  private readonly selectedSectionIdState = signal<string | null>(null);

  readonly tracks = COURSE_TRACKS;
  readonly catalog = this.catalogState.asReadonly();
  readonly isLoading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly query = this.queryState.asReadonly();
  readonly selectedTrack = this.trackState.asReadonly();

  readonly sections = computed<CourseSection[]>(() => this.catalogState()?.sections ?? []);

  readonly filteredSections = computed<CourseSection[]>(() =>
    filterCourseSections(this.sections(), {
      query: this.queryState(),
      track: this.trackState(),
    })
  );

  readonly selectedSection = computed<CourseSection | null>(() => {
    const visible = this.filteredSections();
    if (visible.length === 0) return null;
    const currentId = this.selectedSectionIdState();
    return visible.find((s) => s.id === currentId) ?? visible[0];
  });

  load(): void {
    if (this.catalogState() || this.loadingState()) {
      return;
    }
    this.loadingState.set(true);
    this.errorState.set(null);

    this.loadCatalogUseCase.execute().subscribe({
      next: (catalog) => {
        this.catalogState.set(catalog);
        if (catalog.sections.length > 0 && !this.selectedSectionIdState()) {
          this.selectedSectionIdState.set(catalog.sections[0].id);
        }
        this.loadingState.set(false);
      },
      error: () => {
        this.errorState.set('Impossibile caricare il catalogo delle sezioni del corso.');
        this.loadingState.set(false);
      },
    });
  }

  reload(): void {
    this.catalogState.set(null);
    this.load();
  }

  setQuery(query: string): void {
    this.queryState.set(query);
  }

  setTrack(track: CourseTrack | 'Tutte'): void {
    this.trackState.set(track);
  }

  selectSection(sectionId: string): void {
    this.selectedSectionIdState.set(sectionId);
  }
}
