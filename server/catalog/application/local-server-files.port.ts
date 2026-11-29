/**
 * @file Port per scansionare i file locali del backend NestJS (`server/`) e del catalogo JSON (`data/catalog/`).
 * @boundedContext Catalog
 * @layer Application (Port / Inversione delle Dipendenze)
 */
import { LocalRepoFileItem } from '../domain/server-modules-catalog.policy';

/** Contratto astratto per ottenere l'elenco dei file backend e degli schemi JSON locali. */
export interface LocalServerFilesScannerPort {
  /** Restituisce tutti i file leggibili (`.ts`, `.json`) sotto `server/` e `data/catalog/`. */
  scanServerAndCatalogFiles(): Promise<readonly LocalRepoFileItem[]>;
}

/** Token DI univoco (`Symbol`) per iniettare {@link LocalServerFilesScannerPort} in NestJS. */
export const LOCAL_SERVER_FILES_SCANNER = Symbol('LOCAL_SERVER_FILES_SCANNER');
