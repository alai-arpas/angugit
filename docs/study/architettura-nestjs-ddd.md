---
title: "Architettura NestJS: Panoramica DDD & Clean Architecture"
subtitle: "Mappa completa del backend di angugit: 3 Bounded Context, Shared Kernel, 4 Layer e Catalogo JSON validato con Zod"
category: "Guide Trasversali"
order: 104
---

# Architettura NestJS: Panoramica DDD & Clean Architecture

Il backend NestJS di **angugit** (`server/`) applica in modo pragmatico i principi di **Domain-Driven Design (DDD)** e **Clean Architecture**, mantenendo le regole di business in TypeScript puro, completamente indipendenti da NestJS, Express, filesystem e API GitHub.

Questa guida funge da **mappa di ingresso** alla serie di documenti dedicati all'architettura backend del progetto.

## Serie di Documenti NestJS DDD in `angugit`

| Ordine | Documento | Focus Principale |
| --- | --- | --- |
| 1 | **Panoramica DDD & Clean Architecture** *(questa guida)* | Visione d'insieme, struttura delle cartelle `server/`, Composition Root e flussi HTTP |
| 2 | [Bounded Context, Linguaggio Ubiquo & Shared Kernel](nestjs-ddd-bounded-contexts.md) | Perché 3 contesti (`catalog`, `study-docs`, `source-access`), confini e `shared/domain` |
| 3 | [I 4 Layer, Dependency Rule, Port & Adapter in NestJS](nestjs-clean-architecture-layers.md) | Inversione delle dipendenze con `Symbol` token, `@Inject`, Use Case e Controller sottili |
| 4 | [Catalogo JSON Strutturato, Validazione Zod & Fallback](nestjs-catalogo-json-zod.md) | Schemi Zod nel Domain, 16 file in `data/catalog/`, `sync:catalog` e doppia sorgente |
| 5 | [Testing Domain Puro, Sicurezza & Evoluzione](nestjs-testing-sicurezza-ddd.md) | 36 test veloci con `node:test`, confinamento `realpathSync` e guida per estendere il backend |

---

## 1. Struttura Reale della Cartella `server/`

```text
server/
├── main.ts                                      # Bootstrap NestJS/Express, header sicurezza, SPA fallback
├── app.module.ts                                # Composition Root (importa solo i 3 Bounded Context)
├── tsconfig.server.json                         # Compilazione server CommonJS in dist/server/
│
├── shared/                                      # Shared Kernel (solo policy pure condivise)
│   └── domain/
│       ├── safe-repo-path.policy.ts             # Allowlist directory/estensioni e anti-traversal
│       └── safe-repo-path.policy.test.ts
│
├── catalog/                                     # Bounded Context 1: Catalogo del Corso
│   ├── catalog.module.ts
│   ├── domain/
│   │   ├── catalog.schema.ts                    # Schemi Zod v4 (manifest + 15 file sezione)
│   │   ├── catalog.model.ts                     # Tipi inferiti da Zod + CourseCatalog
│   │   ├── catalog.metadata.ts                  # Metadati didattici delle 15 sezioni
│   │   ├── catalog-builder.policy.ts            # Policy pura di selezione snapshot finali e alberi
│   │   ├── catalog.schema.test.ts
│   │   └── catalog-builder.policy.test.ts
│   ├── application/
│   │   ├── catalog-repository.port.ts           # Port CATALOG_REPOSITORY (Symbol)
│   │   ├── course-tree.port.ts                  # Port COURSE_TREE_GATEWAY (Symbol)
│   │   ├── get-course-catalog.use-case.ts       # Strategia JSON primario -> GitHub fallback
│   │   └── get-course-catalog.use-case.test.ts
│   ├── infrastructure/
│   │   ├── json-catalog-repository.adapter.ts   # Lettura confinata di data/catalog/ + Zod
│   │   ├── json-catalog-repository.adapter.test.ts
│   │   ├── github-tree-gateway.adapter.ts       # Fallback GitHub Trees API (cache 60 min)
│   │   └── sync-catalog-json.cli.ts             # CLI npm run sync:catalog
│   └── presentation/
│       └── catalog.controller.ts                # GET /api/catalog
│
├── study-docs/                                  # Bounded Context 2: Schede di Studio Markdown
│   ├── study-docs.module.ts
│   ├── domain/
│   │   ├── study-doc.model.ts
│   │   ├── study-doc.parser.ts                  # Validazione slug, YAML front-matter, tempo lettura
│   │   └── study-doc.parser.test.ts
│   ├── application/
│   │   ├── study-doc-repository.port.ts         # Port STUDY_DOC_REPOSITORY (Symbol)
│   │   ├── list-study-docs.use-case.ts
│   │   ├── get-study-doc-by-slug.use-case.ts
│   │   └── study-docs.use-cases.test.ts
│   ├── infrastructure/
│   │   └── fs-study-doc-repository.adapter.ts   # Lettura dinamica di docs/study/*.md
│   └── presentation/
│       └── study-docs.controller.ts             # GET /api/docs, GET /api/docs/:slug
│
└── source-access/                               # Bounded Context 3: Accesso Sicuro ai Sorgenti
    ├── source-access.module.ts
    ├── domain/
    │   ├── source-file.model.ts                 # Mappatura linguaggi e conteggio righe
    │   ├── remote-source-url.policy.ts          # Costruzione URL sicuri verso GitHub raw/blob
    │   └── remote-source-url.policy.test.ts
    ├── application/
    │   ├── source-file-reader.port.ts           # Port LOCAL & REMOTE_SOURCE_FILE_READER
    │   ├── read-source-file.use-case.ts         # Routing policy-driven locale vs remoto
    │   └── read-source-file.use-case.test.ts
    ├── infrastructure/
    │   ├── local-path-confinement.ts            # Confinamento fs.realpathSync
    │   ├── local-path-confinement.test.ts
    │   ├── fs-confined-file-reader.adapter.ts   # Lettura locale di docs/study/
    │   └── github-raw-file-reader.adapter.ts    # Lettura remota da raw.githubusercontent.com
    └── presentation/
        └── source-files.controller.ts           # GET /api/files?path=...
```

---

## 2. Composition Root & Avvio (`main.ts` e `app.module.ts`)

In Clean Architecture la **Composition Root** è l'unico punto in cui i moduli vengono assemblati. In `angugit`, `server/app.module.ts` non contiene nessuna logica di business né provider sparsi: importa esclusivamente i 3 Bounded Context.

```ts
@Module({
  imports: [CatalogModule, StudyDocsModule, SourceAccessModule],
})
export class AppModule {}
```

`server/main.ts` si occupa solo del bootstrap infrastrutturale HTTP:
- imposta gli header difensivi `X-Content-Type-Options: nosniff` e `Referrer-Policy: no-referrer`;
- serve i file statici compilati del frontend Angular (`dist/web/browser`);
- espone un fallback SPA su `index.html` escludendo i percorsi `/api/*`, così le route Angular (`/explorer`, `/diagrams`, `/study/...`) funzionano al reload senza interferire con gli endpoint NestJS.

---

## 3. Mappa Rapida degli Endpoint REST

| Endpoint | Bounded Context | Use Case | Sorgente Dati |
| --- | --- | --- | --- |
| `GET /api/catalog` | `Catalog` | `GetCourseCatalogUseCase` | `data/catalog/` (Zod JSON) con fallback `api.github.com` |
| `GET /api/docs` | `Study Docs` | `ListStudyDocsUseCase` | `docs/study/*.md` su filesystem locale |
| `GET /api/docs/:slug` | `Study Docs` | `GetStudyDocBySlugUseCase` | `docs/study/<slug>.md` su filesystem locale |
| `GET /api/files?path=...` | `Source Access` | `ReadSourceFileUseCase` | `raw.githubusercontent.com` (`code-snapshots/`) o disco (`docs/study/`) |

---

## 4. Invarianti Architetturali del Progetto

1. **Zero framework nei `domain/`**: nessun file sotto `server/*/domain/` o `server/shared/domain/` può importare `@nestjs/*`, `express`, `node:fs` o chiamare `fetch()`.
2. **Nessuna duplicazione del codice del corso**: `angugit` conserva solo l'indice JSON strutturato degli snapshot finali (`data/catalog/`) e legge i sorgenti originali su richiesta in sola lettura da GitHub.
3. **Dipendenze invertite verso il centro**: ogni Use Case parla solo con interfacce (`*Port`) iniettate tramite `Symbol`, mai direttamente con gli adapter concreti.

Prosegui con la prossima guida: [Bounded Context, Linguaggio Ubiquo & Shared Kernel](nestjs-ddd-bounded-contexts.md).
