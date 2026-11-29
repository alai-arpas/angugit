---
title: "05. Debugging di Applicazioni Angular"
subtitle: "Errori di compilazione, source maps, breakpoints e Angular DevTools"
category: "Sezioni del Corso"
order: 5
section: "05-debugging"
---

# 05. Debugging di Applicazioni Angular

Saper leggere velocemente gli errori del compilatore Angular (`NG0xxx`) e ispezionare l’albero dei componenti a runtime riduce drasticamente il tempo speso su bug ricorrenti.

## Concetti Chiave

- **Errori di Compilazione Template (`NG8001` / `NG8002`)**: spesso dovuti a componenti o direttive dimenticati in `imports` (standalone) o `declarations` (moduli).
- **Breakpoints & Source Maps**: grazie alle source map generate dal build di sviluppo è possibile fermare l’esecuzione direttamente sul TypeScript originale in DevTools.
- **Angular DevTools**: estensione del browser per ispezionare:
  - gerarchia dei componenti e valori di proprietà/Signals in tempo reale;
  - albero degli **Injector** (Dependency Injection);
  - profiler della **Change Detection** per individuare cicli lenti.

## File Reali nello Snapshot Finale (`02-finished`)

- [app.component.ts](code-snapshots/05-debugging/02-finished/src/app/app.component.ts) — stato corretto dell’applicazione EasyTrack dopo il debug
- [app.component.html](code-snapshots/05-debugging/02-finished/src/app/app.component.html) — template con binding verificati

## Approfondimenti Collegati

- Scopri il ciclo di vita dei componenti in [06. Components & Templates — Deep Dive](./06-cmp-deep-dive.md)
- Approfondisci le prestazioni in [10. Change Detection — OnPush, Signals & Zoneless](./10-change-detection.md)
