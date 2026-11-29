---
title: "06. Components & Templates — Deep Dive"
subtitle: "Proiezione multi-slot, host binding, ViewChild, Lifecycle, DestroyRef, effect() e model()"
category: "Sezioni del Corso"
order: 6
section: "06-cmp-deep-dive"
---

# 06. Components & Templates — Deep Dive

Questa sezione scende nei meccanismi avanzati di progettazione dei componenti riusabili in Angular moderno.

## Concetti Chiave

- **Content Projection avanzata**: `<ng-content select="..." />` multi-slot, fallback content e attributo `ngProjectAs`.
- **Host Elements & `ViewEncapsulation`**: selettori di attributo (`button[appButton]`), proprietà `host: { ... }` nel decoratore `@Component` e scoping CSS (`Emulated` vs `None`).
- **Query su Vista e Contenuto**: `viewChild()` / `contentChild()` (Signal-based) per accedere in modo tipizzato a elementi DOM o componenti figli.
- **Lifecycle Hooks & Cleanup**: `ngOnInit`, `ngOnChanges`, `afterRender`, `afterNextRender` e `DestroyRef.onDestroy(...)` come alternativa composabile a `ngOnDestroy`.
- **Reattività & Custom Two-Way Binding**: uso di `effect()` per side-effect reattivi e della funzione `model<T>()` per implementare `[(size)]` senza boilerplate.

## File Reali nello Snapshot Finale (`21-custom-2w-binding-model-fn`) & Lifecycle

- [rect.component.ts](code-snapshots/06-cmp-deep-dive/21-custom-2w-binding-model-fn/src/app/rect/rect.component.ts) — custom two-way binding con `model.required<...>()`
- [app.component.ts](code-snapshots/06-cmp-deep-dive/21-custom-2w-binding-model-fn/src/app/app.component.ts) — collegamento `[(size)]` sul componente figlio
- [lifecycle.component.ts](code-snapshots/06-cmp-deep-dive/lifecycle-deep-dive/src/app/lifecycle/lifecycle.component.ts) — demo completa dei lifecycle hook Angular

## Approfondimenti Collegati

- Esplora il diagramma **Component Tree, Input/Output & Signals** nella scheda Diagrammi
- Prosegui con [07. Directives — Deep Dive & Host Directives](./07-directives-deep-dive.md)
