import { Routes } from '@angular/router';
import { CourseExplorerComponent } from './catalog/presentation/course-explorer.component';
import { DiagramsViewComponent } from './diagrams/presentation/diagrams-view.component';
import { StudyDocsViewComponent } from './study/presentation/study-docs-view.component';

export const appRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'explorer',
  },
  {
    path: 'explorer',
    component: CourseExplorerComponent,
    title: 'Esploratore del Corso — Angular Learning Hub',
  },
  {
    path: 'diagrams',
    component: DiagramsViewComponent,
    title: 'Diagrammi Interattivi — Angular Learning Hub',
  },
  {
    path: 'study',
    component: StudyDocsViewComponent,
    title: 'Schede di Studio — Angular Learning Hub',
  },
  {
    path: 'study/:slug',
    component: StudyDocsViewComponent,
    title: 'Schede di Studio — Angular Learning Hub',
  },
  {
    path: '**',
    redirectTo: 'explorer',
  },
];
