/**
 * @file Port gateway per ottenere l'albero ricorsivo del repository del corso.
 * @boundedContext Catalog
 * @layer Application (Port / Inversione delle Dipendenze)
 */
import { CourseTreeItem } from '../domain/catalog.model';

/** Contratto astratto verso la sorgente remota dell'albero file (es. GitHub Git Trees API). */
export interface CourseTreeGatewayPort {
  /** Recupera l'elenco piatto dei nodi (`blob` e `tree`) del repository originale. */
  fetchCourseTree(): Promise<readonly CourseTreeItem[]>;
}

/** Token DI univoco (`Symbol`) per iniettare {@link CourseTreeGatewayPort} in NestJS. */
export const COURSE_TREE_GATEWAY = Symbol('COURSE_TREE_GATEWAY');
