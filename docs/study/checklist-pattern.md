---
title: "Checklist & Confronto Pattern Angular"
subtitle: "Signals vs RxJS, Template-Driven vs Reactive Forms, Standalone vs NgModules"
category: "Guide Trasversali"
order: 202
---

# Checklist & Confronto Pattern Angular

Guida rapida per scegliere l’astrazione corretta in un progetto Angular moderno (19+) senza sovra-ingegnerizzare o introdurre debito tecnico.

---

## 1. Signals vs RxJS

| Criterio | Angular Signals (`signal`, `computed`, `effect`) | RxJS (`Observable`, `Subject`, operatori) |
| :--- | :--- | :--- |
| **Natura del dato** | Stato sincrono con un valore sempre disponibile | Stream di eventi asincroni nel tempo |
| **Aggiornamento UI** | Granulare, compatibile nativamente con `OnPush` e Zoneless | Richiede `async` pipe, `toSignal()` o `markForCheck()` |
| **Casi ideali** | Stato locale UI, filtri, carrelli, Facade store, valori derivati | Richieste HTTP (`HttpClient`), `debounceTime`, `switchMap`, WebSocket |
| **Gestione cleanup** | Automatica per `computed()` e `effect()` nel contesto DI | Richiede `takeUntilDestroyed()`, `DestroyRef` o `async` pipe |
| **Codice reale** | [messages.service.ts](code-snapshots/10-change-detection/08-zoneless/src/app/messages/messages.service.ts) | [app.component.ts](code-snapshots/11-rxjs/06-deep-dive/src/app/app.component.ts) |

**Regola pratica**: usa **Signals** per lo stato e i dati derivati; usa **RxJS** per orchestrare asincronia complessa (race condition, retry, cancellazione) convertendo il risultato al confine con `toSignal()`.

---

## 2. Template-Driven Forms vs Reactive Forms

| Criterio | Template-Driven (`FormsModule`) | Reactive Forms (`ReactiveFormsModule`) |
| :--- | :--- | :--- |
| **Dove vive il modello** | Nel template HTML tramite `ngModel` | In TypeScript (`FormGroup`, `FormControl`, `FormArray`) |
| **Tipizzazione statica** | Limitata | Completa e verificata dal compilatore (`strictTemplates`) |
| **Validatori complessi** | Richiedono direttive custom | Funzioni pure riutilizzabili e testabili senza DOM |
| **Form dinamici** | Scomodi da scalare | Naturali con `FormArray` e `valueChanges` |
| **Quando usarlo** | Piccoli form (ricerca, login base, 2–3 campi) | Form multi-step, cross-field validation, app enterprise |
| **Codice reale** | [new-task.component.ts](code-snapshots/02-essentials/36-localstorage/src/app/tasks/new-task/new-task.component.ts) | [signup.component.ts](code-snapshots/13-forms/16-multi-input-validator/src/app/auth/signup/signup.component.ts) |

---

## 3. Standalone Components vs NgModules

| Criterio | Standalone (Default Angular 19+) | NgModules (Legacy / Ibrido) |
| :--- | :--- | :--- |
| **Dichiarazione dipendenze** | Locale nel componente (`imports: [...]`) | Centralizzata nel `@NgModule` |
| **Lazy Loading** | Granulare su singolo componente (`loadComponent`) o `@defer` | Per intero Feature Module (`loadChildren`) |
| **Boilerplate** | Minimo, bootstrapping con `bootstrapApplication()` | Più file (`AppModule`, `SharedModule`, `RoutingModule`) |
| **Codice reale** | [app.component.ts](code-snapshots/02-essentials/36-localstorage/src/app/app.component.ts) | [app.module.ts](code-snapshots/03-essentials-modules/04-multiple-modules/src/app/app.module.ts) |

---

## Checklist Pre-Release (Qualità & Clean Architecture)

- [ ] **Componenti sottili**: nessuna logica di dominio o fetch HTTP diretto nei componenti `presentation/`.
- [ ] **`ChangeDetectionStrategy.OnPush`** abilitato su tutti i componenti.
- [ ] **Dominio puro**: zero import da `@angular/*` in `domain/`, coperto da test unitari veloci (`node:test`).
- [ ] **Port & Adapter**: dipendenze infrastrutturali astratte dietro `InjectionToken`.
- [ ] **Sicurezza template**: mai iniettare HTML non sanitizzato; per Markdown o codice evidenziato passare sempre da `DOMPurify`.
- [ ] **Accessibilità**: elementi nativi (`<button>`, `<a>`, `<label>`), contrasto AA e navigazione da tastiera (`Esc`, `Tab`).

Prosegui con [Risorse & Documentazione Tecnica Ufficiale](./risorse-ufficiali.md).
