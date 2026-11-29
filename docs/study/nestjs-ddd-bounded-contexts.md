---
title: "NestJS DDD: Bounded Context, Linguaggio Ubiquo & Shared Kernel"
subtitle: "Come angugit suddivide il dominio backend in 3 contesti isolati evitando il monolite accoppiato"
category: "Guide Trasversali"
order: 105
---

# NestJS DDD: Bounded Context, Linguaggio Ubiquo & Shared Kernel

Uno degli errori più frequenti nelle applicazioni NestJS è organizzare il codice per **ruolo tecnico** (`controllers/`, `services/`, `dtos/`, `utils/`) con un singolo servizio "tuttofare" (`CourseService`) che legge file, chiama GitHub, fa parsing Markdown e valida percorsi di sicurezza nello stesso posto.

In **angugit** il backend adotta un approccio **Domain-Driven Design (DDD)** strategico: la struttura di primo livello di `server/` rispecchia i **confini di dominio (Bounded Context)**, non i tipi tecnici dei file.

---

## 1. Perché 3 Bounded Context in `angugit`

Analizzando le responsabilità reali del backend emergono 3 aree con cicli di cambiamento, modelli dati e regole di validazione distinti:

| Bounded Context | Linguaggio Ubiquo (Termini di Dominio) | Motivo di Cambiamento |
| --- | --- | --- |
| **`Catalog`** (`server/catalog/`) | `CourseCatalog`, `CourseSection`, `FinalSnapshot`, `RepoFolderNode`, `CatalogManifest` | Cambia quando cambia la struttura didattica del corso, i track o il formato del catalogo JSON |
| **`Study Docs`** (`server/study-docs/`) | `StudyDocSummary`, `StudyDocDetail`, `StudyDocCategory`, `Slug`, `FrontMatter` | Cambia quando cambiano i metadati Markdown, le categorie o il calcolo del tempo di lettura |
| **`Source Access`** (`server/source-access/`) | `SourceFileDocument`, `SourceAccessResult`, `SafeRepoPath`, `RemoteSourceUrl` | Cambia quando cambiano le regole di sicurezza in sola lettura, i linguaggi evidenziati o i limiti di payload |

Separarli in 3 moduli NestJS (`CatalogModule`, `StudyDocsModule`, `SourceAccessModule`) permette di modificare la persistenza di un contesto — come abbiamo fatto introducendo i 16 file JSON validati con Zod nel contesto `Catalog` — **senza toccare una sola riga** di `Study Docs` o `Source Access`.

---

## 2. Context Map e Relazioni tra Contesti

```text
                       ┌──────────────────────────┐
                       │     Shared Kernel        │
                       │  server/shared/domain/   │
                       │   SafeRepoPath policy    │
                       └───────▲──────────▲───────┘
                               │          │
              usa estensioni   │          │  usa validazione completa
              consentite       │          │  di directory/estensioni
                               │          │
   ┌───────────────────────────┴──┐    ┌──┴───────────────────────────┐
   │      Catalog Context         │    │    Source Access Context     │
   │  GET /api/catalog            │    │  GET /api/files?path=...     │
   │  (data/catalog + GitHub)     │    │  (GitHub raw + docs/study)   │
   └──────────────┬───────────────┘    └──────────────▲───────────────┘
                  │                                   │
                  │  costanti URL repo upstream       │  riusato helper
                  │  (UPSTREAM_REPO_URL / BRANCH)     │  local-path-confinement
                  └─────────────────┐                 │
                                    ▼                 │
                       ┌──────────────────────────────┴─┐
                       │       Study Docs Context       │
                       │  GET /api/docs, /api/docs/:slug│
                       │  (docs/study/*.md)             │
                       └────────────────────────────────┘
```

### Cosa ogni contesto possiede (e cosa NON deve sapere)

- **`Catalog`**:
  - Possiede gli schemi Zod (`catalog.schema.ts`), i metadati didattici (`catalog.metadata.ts`) e le regole per scegliere lo snapshot finale (`selectFinalSnapshotName`) e costruire l'albero cartelle (`buildFolderTree`).
  - **Non sa** come si fa parsing dei file Markdown e **non legge mai** il contenuto dei file sorgente `.ts`/`.html` del corso.
- **`Study Docs`**:
  - Possiede le regole sullo slug (`isValidStudyDocSlug`), l'estrazione del front-matter YAML (`extractFrontMatter`), la classificazione (`Guide Trasversali` vs `Sezioni del Corso`) e il tempo di lettura (`estimateReadingMinutes`).
  - **Non sa** nulla di GitHub, degli snapshot del corso o degli schemi Zod del catalogo.
- **`Source Access`**:
  - Possiede le policy per costruire URL sicuri verso `raw.githubusercontent.com` e `github.com/.../blob/...` (`remote-source-url.policy.ts`), il rilevamento del linguaggio per l'highlighting (`resolveLanguageFromExtension`) e il routing tra sorgenti remoti e locali.
  - **Non sa** come le sezioni sono organizzate nel catalogo né come il Markdown viene trasformato in HTML.

---

## 3. Il Ruolo dello Shared Kernel (`server/shared/domain/`)

Nel DDD lo **Shared Kernel** è una piccola porzione di dominio condivisa esplicitamente tra più contesti. La regola d'oro è mantenerlo **minuscolo e stabile**, perché ogni modifica impatta tutti i contesti che dipendono da esso.

In `angugit`, lo Shared Kernel contiene un unico modulo puro: `server/shared/domain/safe-repo-path.policy.ts`.

Esso definisce:
- `ALLOWED_ROOT_DIRS = ['code-snapshots', 'docs/study'] as const`
- `ALLOWED_EXTENSIONS = new Set(['.ts', '.html', '.css', '.scss', '.json', '.md'])`
- `MAX_FILE_SIZE_BYTES = 512 * 1024`
- il Value Object / risultato tipizzato `SafeRepoPath | PathPolicyError` prodotto da `validateSafePathPolicy(rawPath)`.

Perché è nello Shared Kernel e non duplicato?
- **`Catalog`** riusa `ALLOWED_EXTENSIONS` ed `extractPosixExtension` per filtrare quali file includere nell'albero degli snapshot finali, garantendo coerenza 1:1 tra i file mostrati nell'Esploratore e i file apribili nel Source Code Drawer.
- **`Source Access`** riusa `validateSafePathPolicy` prima di qualsiasi accesso a disco o rete, bloccando path traversal, segmenti segreti (`.env`, `.git`, `secret`, `.pem`) ed estensioni non ammesse.

---

## 4. Anti-Pattern Evitati in `angugit`

- **Nessun "God Service" condiviso**: non esiste un `AppService` o `GithubService` globale iniettato ovunque.
- **Nessuna dipendenza circolare tra moduli NestJS**: `CatalogModule`, `StudyDocsModule` e `SourceAccessModule` sono fratelli indipendenti montati solo in `AppModule`.
- **Nessun DTO HTTP nel Domain**: i modelli di dominio (`CourseCatalog`, `StudyDocDetail`, `SourceFileDocument`) non dipendono da decoratori HTTP o di validazione web (`class-validator` sui controller), restando riusabili anche fuori da NestJS (es. nello script CLI `sync-catalog-json.cli.ts`).

---

## Collegamenti nella Serie

- Torna alla [Panoramica DDD & Clean Architecture](architettura-nestjs-ddd.md)
- Prossima guida: [I 4 Layer, Dependency Rule, Port & Adapter in NestJS](nestjs-clean-architecture-layers.md)
- Confronto lato Angular: [09. Services & Dependency Injection](09-services-deep-dive.md)
