---
title: "08. Trasformare Valori con le Pipes"
subtitle: "Custom pipes, parametri multipli, pure vs impure e implicazioni di performance"
category: "Sezioni del Corso"
order: 8
section: "08-pipes-deep-dive"
---

# 08. Trasformare Valori con le Pipes

Le **Pipe** incapsulano trasformazioni puramente presentazionali nei template mantenendo pulita la logica dei componenti.

## Concetti Chiave

- **Interfaccia `PipeTransform`**: ogni pipe custom implementa `transform(value, ...args)` ed è decorata con `@Pipe({ name: '...', standalone: true })`.
- **Parametri e Concatenazione**: una pipe può accettare opzioni tipizzate (es. `temp:'cel':'fah'`) e comporsi in pipeline nel template.
- **Pure Pipes (default)**: Angular ricalcola `transform()` solo quando cambia il valore primitivo o il **riferimento** dell’oggetto/array. Sono estremamente veloci.
- **Impure Pipes (`pure: false`)**: vengono eseguite a ogni ciclo di Change Detection; utili solo in casi mirati come ordinamento di array mutati in-place, ma spesso sostituibili da `computed()` su Signals immutabili.

## File Reali nello Snapshot Finale (`06-finished`)

- [temperature.pipe.ts](code-snapshots/08-pipes-deep-dive/06-finished/src/app/temperature.pipe.ts) — conversione Celsius ↔ Fahrenheit con parametri tipizzati
- [sort.pipe.ts](code-snapshots/08-pipes-deep-dive/06-finished/src/app/sort.pipe.ts) — ordinamento array ascendente/discendente senza mutare l’originale
- [app.component.ts](code-snapshots/08-pipes-deep-dive/06-finished/src/app/app.component.ts) — applicazione combinata delle pipe nel template

## Approfondimenti Collegati

- Vedi come evitare ricalcoli inutili in [10. Change Detection — OnPush, Signals & Zoneless](./10-change-detection.md)
- Prosegui con [09. Services & Dependency Injection Gerarchica](./09-services-deep-dive.md)
