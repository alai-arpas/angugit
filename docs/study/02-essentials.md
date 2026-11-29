---
title: "02. Angular Essentials — Standalone, Componenti & Signals"
subtitle: "Componenti standalone, binding, Input/Output, @for/@if, servizi con inject() e localStorage"
category: "Sezioni del Corso"
order: 2
section: "02-essentials"
---

# 02. Angular Essentials — Standalone, Componenti & Signals

Questa sezione costruisce l’applicazione **EasyTrack** introducendo il modello mentale moderno di Angular basato su **Standalone Components** e **Signals**.

## Concetti Chiave

- **Standalone Components**: ogni componente dichiara le proprie dipendenze direttamente in `imports: [...]` senza passare da `NgModule`.
- **Data Binding & Signals**: uso di `signal()` e `computed()` per stato locale reattivo, insieme a string interpolation `{{ ... }}`, property binding `[prop]` ed event binding `(click)`.
- **Comunicazione Padre ↔ Figlio**: `input.required<T>()` / `@Input()` per i dati in ingresso e `output<T>()` / `@Output()` per gli eventi verso il contenitore.
- **Nuovo Control Flow**: blocchi nativi `@for (item of items; track item.id)` e `@if (...) { ... } @else { ... }` al posto di `*ngFor` e `*ngIf`.
- **Content Projection & Servizi**: riuso di shell UI con `<ng-content />` e condivisione della logica tramite `TasksService` iniettato con `inject()` e persistenza su `localStorage`.

## File Reali nello Snapshot Finale (`36-localstorage`)

- [app.component.ts](code-snapshots/02-essentials/36-localstorage/src/app/app.component.ts) — orchestrazione utenti e task selezionati
- [user.component.ts](code-snapshots/02-essentials/36-localstorage/src/app/user/user.component.ts) — input tipizzati, getter/computed e emissione evento selezione
- [tasks.service.ts](code-snapshots/02-essentials/36-localstorage/src/app/tasks/tasks.service.ts) — gestione stato task con persistenza `localStorage`
- [new-task.component.ts](code-snapshots/02-essentials/36-localstorage/src/app/tasks/new-task/new-task.component.ts) — two-way binding `[(ngModel)]` e invio form
- [card.component.ts](code-snapshots/02-essentials/36-localstorage/src/app/shared/card/card.component.ts) — componente contenitore con `<ng-content />`

## Approfondimenti Collegati

- Confronta questo approccio con [03. Lavorare con gli NgModules](./03-essentials-modules.md)
- Passa alla guida trasversale [Checklist & Confronto Pattern](./checklist-pattern.md)
