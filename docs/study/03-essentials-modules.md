---
title: "03. Lavorare con gli NgModules"
subtitle: "AppModule, SharedModule, TasksModule e interoperabilità con Standalone"
category: "Sezioni del Corso"
order: 3
section: "03-essentials-modules"
---

# 03. Lavorare con gli NgModules

Anche se Angular 19+ adotta **Standalone** come default, molte applicazioni aziendali esistenti usano ancora `NgModule`. Questa sezione mostra come migrare e organizzare EasyTrack in moduli multipli.

## Concetti Chiave

- **`@NgModule`**: dichiara componenti non-standalone in `declarations`, importa moduli esterni in `imports` ed espone simboli riutilizzabili in `exports`.
- **`BrowserModule` vs `CommonModule`**: `BrowserModule` va importato **una sola volta** nel modulo root (`AppModule`), mentre i feature module usano `CommonModule`.
- **Feature & Shared Modules**: separazione tra `SharedModule` (es. `CardComponent`) e `TasksModule` per evitare un `AppModule` monolitico.
- **Bootstrap**: `platformBrowserDynamic().bootstrapModule(AppModule)` al posto di `bootstrapApplication(AppComponent)`.

## File Reali nello Snapshot Finale (`04-multiple-modules`)

- [app.module.ts](code-snapshots/03-essentials-modules/04-multiple-modules/src/app/app.module.ts) — modulo radice con `bootstrap: [AppComponent]`
- [app.component.ts](code-snapshots/03-essentials-modules/04-multiple-modules/src/app/app.component.ts) — componente root dichiarato nel modulo
- [app.component.html](code-snapshots/03-essentials-modules/04-multiple-modules/src/app/app.component.html) — template invariato rispetto alla versione standalone

## Approfondimenti Collegati

- Vedi il confronto completo in [Checklist & Confronto Pattern](./checklist-pattern.md)
- Torna ai fondamenti moderni: [02. Angular Essentials](./02-essentials.md)
