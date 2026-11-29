/**
 * @file Port di lettura del catalogo strutturato locale (`data/catalog/`).
 * @boundedContext Catalog
 * @layer Application (Port / Inversione delle Dipendenze)
 */
import { CourseCatalog } from '../domain/catalog.model';

/** Contratto astratto per caricare il catalogo pre-generato (es. da file JSON validati con Zod). */
export interface CatalogRepositoryPort {
  /**
   * Restituisce il catalogo validato oppure `null` se la sorgente locale non è presente,
   * consentendo allo Use Case di attivare il fallback live su GitHub.
   */
  loadCatalog(): Promise<CourseCatalog | null>;
}

/** Token DI univoco (`Symbol`) per iniettare {@link CatalogRepositoryPort} in NestJS. */
export const CATALOG_REPOSITORY = Symbol('CATALOG_REPOSITORY');
