import { CourseCatalog } from '../domain/catalog.model';

export interface CatalogRepositoryPort {
  loadCatalog(): Promise<CourseCatalog | null>;
}

export const CATALOG_REPOSITORY = Symbol('CATALOG_REPOSITORY');
