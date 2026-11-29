---
title: "Architettura Backend NestJS: DDD & Clean Architecture"
subtitle: "Come è strutturato il server di documentazione in 3 Bounded Context, Domain puro e Port/Adapter"
category: "Guide Trasversali"
order: 104
---

# Architettura Backend NestJS: DDD & Clean Architecture

Il backend NestJS di **Angular Learning Hub** applica gli stessi principi di **Domain-Driven Design (DDD)** e **Clean Architecture** del frontend Angular, separando le regole di business pure dai dettagli infrastrutturali (HTTP, filesystem e API GitHub).

## 1. I 3 Bounded Context + Shared Kernel

Ogni responsabilità vive in un modulo NestJS isolato con linguaggio ubiquo e confini espliciti:

| Bounded Context | Responsabilità | Endpoint REST |
| --- | --- | --- |
| **Catalog** | Trasforma l'albero del repository del corso nelle 15 sezioni didattiche, seleziona lo snapshot finale e costruisce la gerarchia file | `GET /api/catalog` |
| **Study Docs** | Gestisce l'elenco e la lettura delle schede Markdown locali (`docs/study/`), validazione slug, parsing YAML front-matter e tempo di lettura | `GET /api/docs`, `GET /api/docs/:slug` |
| **Source Access** | Applica le policy di sicurezza sui percorsi e smista la lettura tra GitHub (`code-snapshots/`) e filesystem locale confinato (`docs/study/`) | `GET /api/files?path=...` |
| **Shared Kernel** | Value object e policy pure di validazione percorsi (`SafeRepoPath`), allowlist di cartelle ed estensioni, limite dimensione file | Usato internamente dai 3 contesti |

## 2. I 4 Layer e la Dependency Rule

All'interno di ogni Bounded Context le dipendenze puntano **sempre verso l'interno** (verso `domain/`):

1. **`domain/` (100% TypeScript puro)**: entità, value object, parser e policy di business. **Zero import da `@nestjs/*`, `express`, `node:fs` o `fetch`**. Testabile in pochi millisecondi con `node:test`.
2. **`application/` (Use Case & Ports)**: orchestra i flussi applicativi (`GetCourseCatalogUseCase`, `ListStudyDocsUseCase`, `GetStudyDocBySlugUseCase`, `ReadSourceFileUseCase`) dipendendo solo da **Port** astratte identificate da `Symbol` token.
3. **`infrastructure/` (Adapters)**: implementa le Port per i dettagli tecnologici — chiamate a `api.github.com` / `raw.githubusercontent.com` con cache in memoria e timeout, oppure accesso al filesystem locale protetto da `realpathSync`.
4. **`presentation/` (HTTP Controllers)**: controller NestJS sottili che ricevono la richiesta HTTP, invocano lo Use Case e mappano gli errori tipizzati di dominio (`INVALID_SLUG`, `FORBIDDEN_PATH`, `NOT_FOUND`, `FILE_TOO_LARGE`, `UPSTREAM_ERROR`) nei corrispondenti codici HTTP (`400`, `403`, `404`, `413`, `502`).

## 3. Inversione delle Dipendenze in NestJS

Ogni modulo di contesto funge da punto di assemblaggio tra **Port** (astrazione nell'Application layer) e **Adapter** (implementazione in Infrastructure):

```ts
@Module({
  controllers: [StudyDocsController],
  providers: [
    ListStudyDocsUseCase,
    GetStudyDocBySlugUseCase,
    {
      provide: STUDY_DOC_REPOSITORY,
      useClass: FsStudyDocRepositoryAdapter,
    },
  ],
})
export class StudyDocsModule {}
```

Grazie a questo pattern:
- gli Use Case non sanno se le schede arrivano dal filesystem, da un database o da un repository remoto;
- i test unitari iniettano finti adapter in memoria senza avviare NestJS né toccare disco o rete;
- `AppModule` resta una semplice **Composition Root** che importa `CatalogModule`, `StudyDocsModule` e `SourceAccessModule`.

## 4. Sicurezza & Confini di Fiducia

- **Confinamento locale (`docs/study/`)**: ogni percorso su disco viene normalizzato, verificato su allowlist e risolto con `realpathSync` per bloccare `..`, file nascosti e symlink esterni.
- **Confinamento remoto (`code-snapshots/`)**: le chiamate verso GitHub usano esclusivamente origini e repository fissi (`api.github.com` e `raw.githubusercontent.com`), con `redirect: 'error'`, timeout e tetto massimo di `512 KB`.
- **Nessuna duplicazione del codice del corso**: `angugit` mantiene solo l'app e le schede `docs/study/`, leggendo i sorgenti originali in sola lettura da GitHub.

## 5. Collegamenti Utili

- Torna al [Percorso Pratico (Livelli 1 → 4)](percorso-pratico.md)
- Consulta la [Checklist & Confronto Pattern](checklist-pattern.md)
- Confronta con la Dependency Injection lato Angular in [09. Services & Dependency Injection](09-services-deep-dive.md) e nello snapshot [09-services / task.model.ts](code-snapshots/09-services-deep-dive/06-finished/src/app/tasks/task.model.ts)
