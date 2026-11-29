---
title: "13. Template-Driven & Reactive Forms"
subtitle: "FormGroup, FormControl, FormArray, validatori custom, asincroni e multi-campo"
category: "Sezioni del Corso"
order: 13
section: "13-forms"
---

# 13. Template-Driven & Reactive Forms

Angular offre due moduli complementari per la gestione dei form: **Template-Driven** (veloce per form semplici) e **Reactive Forms** (tipizzato, scalabile e facilmente testabile per flussi complessi).

## Concetti Chiave

- **Template-Driven (`FormsModule`)**: Angular costruisce il modello `NgForm` a partire dagli attributi nel template (`ngModel`, `required`, `email`, `#form="ngForm"`).
- **Reactive Forms (`ReactiveFormsModule`)**: la struttura è definita esplicitamente in TypeScript con `new FormGroup({ ... })`, `new FormControl('', { validators: [...] })` e `new FormArray([...])`.
- **Validatori Custom & Asincroni**: funzioni pure `(control: AbstractControl) => ValidationErrors | null` oppure asincrone che ritornano un `Observable` (es. verifica unicità email).
- **Validatori Multi-Input (Cross-Field)**: applicati a un `FormGroup` annidato (es. `passwords: new FormGroup({ password, confirmPassword }, { validators: [equalValues('password', 'confirmPassword')] })`).

## File Reali nello Snapshot Finale (`16-multi-input-validator`)

- [login.component.ts](code-snapshots/13-forms/16-multi-input-validator/src/app/auth/login/login.component.ts) — reactive form di login con validatore custom e async validator
- [signup.component.ts](code-snapshots/13-forms/16-multi-input-validator/src/app/auth/signup/signup.component.ts) — form complesso con `FormGroup` annidati, `FormArray` e validatore `equalValues`
- [signup.component.html](code-snapshots/13-forms/16-multi-input-validator/src/app/auth/signup/signup.component.html) — binding `formGroupName` e `formArrayName`

## Approfondimenti Collegati

- Vedi la matrice di decisione in [Checklist & Confronto Pattern](./checklist-pattern.md)
- Prosegui con [14. Routing, Route Params, Resolvers & Guards](./14-routing.md)
