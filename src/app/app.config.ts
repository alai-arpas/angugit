import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { CATALOG_REPOSITORY_PORT } from './catalog/application/catalog.port';
import { HttpCatalogRepository } from './catalog/infrastructure/http-catalog.repository';
import { httpInspectorInterceptor } from './inspector/infrastructure/http-inspector.interceptor';
import { STUDY_DOCS_PORT } from './study/application/study-docs.port';
import { HttpStudyDocsRepository } from './study/infrastructure/http-study-docs.repository';
import { appRoutes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(appRoutes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([httpInspectorInterceptor])),
    { provide: CATALOG_REPOSITORY_PORT, useExisting: HttpCatalogRepository },
    { provide: STUDY_DOCS_PORT, useExisting: HttpStudyDocsRepository },
  ],
};
