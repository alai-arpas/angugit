import { CourseTreeItem } from '../domain/catalog.model';

export interface CourseTreeGatewayPort {
  fetchCourseTree(): Promise<readonly CourseTreeItem[]>;
}

export const COURSE_TREE_GATEWAY = Symbol('COURSE_TREE_GATEWAY');
