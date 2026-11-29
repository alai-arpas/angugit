---
title: "09. Services & Dependency Injection Gerarchica"
subtitle: "Root Injector, Element Injector, InjectionToken e servizi composti"
category: "Sezioni del Corso"
order: 9
section: "09-services-deep-dive"
---

# 09. Services & Dependency Injection Gerarchica

Il sistema di **Dependency Injection (DI)** è la spina dorsale dell’architettura Angular: consente disaccoppiamento, testabilità e controllo granulare dello scope delle istanze (proprio come il pattern Port/Adapter nella Clean Architecture).

## Concetti Chiave

- **Albero degli Injector**:
  1. **NullInjector** (lancia errore se il token non esiste);
  2. **Platform & Root / Environment Injector** (`providedIn: 'root'` o `providers` in `bootstrapApplication` / rotte);
  3. **Element Injector** (`providers: [MyService]` su un singolo componente: crea una nuova istanza isolata per quel sotto-albero).
- **`inject()` vs Constructor Injection**: `inject(Token)` funziona nel campo di classe, nei factory provider, nelle guardie funzionali e negli interceptor.
- **`InjectionToken<T>`**: fondamentale per iniettare valori di configurazione, interfacce astratte o port di dominio che non hanno una rappresentazione a runtime in TypeScript.

## File Reali nello Snapshot Finale (`06-finished`)

- [main.ts](code-snapshots/09-services-deep-dive/06-finished/src/main.ts) — registrazione di provider a livello applicativo con `InjectionToken`
- [tasks.service.ts](code-snapshots/09-services-deep-dive/06-finished/src/app/tasks/tasks.service.ts) — servizio con stato a Signals che inietta `LoggingService`
- [logging.service.ts](code-snapshots/09-services-deep-dive/06-finished/src/app/logging.service.ts) — servizio singleton fornito in `root`
- [task.model.ts](code-snapshots/09-services-deep-dive/06-finished/src/app/tasks/task.model.ts) — `TASK_STATUS_OPTIONS` definito tramite `InjectionToken`
- [tasks-list.component.ts](code-snapshots/09-services-deep-dive/06-finished/src/app/tasks/tasks-list/tasks-list.component.ts) — provider locale a livello di Element Injector

## Approfondimenti Collegati

- Visualizza la gerarchia nel diagramma **Dependency Injection Gerarchica**
- Prosegui con [10. Change Detection — OnPush, Signals & Zoneless](./10-change-detection.md)
