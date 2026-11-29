import { inject } from '@angular/core';
import { CanActivateFn, Router, Routes } from '@angular/router';
import { CourseExplorerComponent } from './catalog/presentation/course-explorer.component';
import { DiagramsViewComponent } from './diagrams/presentation/diagrams-view.component';
import { hasLiveApp } from './live-apps/domain/live-app-registry.model';
import { LiveAppsViewComponent } from './live-apps/presentation/live-apps-view.component';
import { StudyDocsViewComponent } from './study/presentation/study-docs-view.component';

const liveAppSectionGuard: CanActivateFn = (route) => {
  const sectionId = route.paramMap.get('sectionId');
  if (hasLiveApp(sectionId)) {
    return true;
  }
  return inject(Router).createUrlTree(['/explorer']);
};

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
    path: 'live',
    pathMatch: 'full',
    redirectTo: 'explorer',
  },
  {
    path: 'live/:sectionId',
    component: LiveAppsViewComponent,
    canActivate: [liveAppSectionGuard],
    title: 'App Live del Corso — Angular Learning Hub',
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
