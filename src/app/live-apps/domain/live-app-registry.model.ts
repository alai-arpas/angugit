export interface LiveAppSourceLink {
  label: string;
  role: string;
  repoPath: string;
}

export interface LiveAppEntry {
  sectionId: string;
  appName: string;
  snapshotName: string;
  subtitle: string;
  description: string;
  studyDocSlug: string;
  concepts: readonly string[];
  sourceLinks: readonly LiveAppSourceLink[];
}

export const LIVE_APPS_REGISTRY: readonly LiveAppEntry[] = [
  {
    sectionId: '02-essentials',
    appName: 'EasyTask',
    snapshotName: '36-localstorage',
    subtitle: 'Task Manager per team con componenti standalone, Signals e persistenza localStorage',
    description:
      'Prima applicazione completa del corso Angular: seleziona un membro del team, aggiungi attività tramite dialog modale, completa i task esistenti e verifica la persistenza automatica su localStorage.',
    studyDocSlug: '02-essentials',
    concepts: [
      'Standalone Components & composizione ad albero',
      'Property Binding [user] & Event Binding (select)',
      'Control Flow moderno @for / @if / @else',
      'Content Projection con <ng-content /> (Card)',
      'DatePipe integrata per la scadenza dei task',
      'Service condiviso con persistenza su localStorage',
    ],
    sourceLinks: [
      {
        label: 'app.component.ts',
        role: 'Root shell & selezione utente',
        repoPath: 'code-snapshots/02-essentials/36-localstorage/src/app/app.component.ts',
      },
      {
        label: 'user.component.ts',
        role: 'Card utente con @Input / @Output',
        repoPath: 'code-snapshots/02-essentials/36-localstorage/src/app/user/user.component.ts',
      },
      {
        label: 'tasks.component.ts',
        role: 'Lista attività e apertura dialog',
        repoPath: 'code-snapshots/02-essentials/36-localstorage/src/app/tasks/tasks.component.ts',
      },
      {
        label: 'tasks.service.ts',
        role: 'Stato attività & localStorage',
        repoPath: 'code-snapshots/02-essentials/36-localstorage/src/app/tasks/tasks.service.ts',
      },
      {
        label: 'new-task.component.ts',
        role: 'Dialog modale creazione task',
        repoPath: 'code-snapshots/02-essentials/36-localstorage/src/app/tasks/new-task/new-task.component.ts',
      },
      {
        label: 'card.component.html',
        role: 'Contenitore condiviso <ng-content />',
        repoPath: 'code-snapshots/02-essentials/36-localstorage/src/app/shared/card/card.component.html',
      },
    ],
  },
];

export function findLiveAppBySectionId(sectionId: string | null | undefined): LiveAppEntry | null {
  if (!sectionId) return null;
  return LIVE_APPS_REGISTRY.find((entry) => entry.sectionId === sectionId) ?? null;
}

export function hasLiveApp(sectionId: string | null | undefined): boolean {
  return findLiveAppBySectionId(sectionId) !== null;
}
