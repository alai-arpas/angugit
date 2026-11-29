# Angular Learning Hub (`angugit`)

Applicazione web interattiva (Angular + NestJS, DDD + Clean Architecture) per esplorare il corso *Angular - The Complete Guide*.

## Sorgente del codice del corso

Questo repository **non duplica** i file di `code-snapshots/` o `attachments/`. Il backend legge in sola lettura l'albero e i sorgenti direttamente dal repository originale:

- [alai-arpas/angular-complete-guide-course-resources (`main`)](https://github.com/alai-arpas/angular-complete-guide-course-resources/tree/main)

La struttura degli snapshot finali (solo metadati e alberi file, validati con Zod) è salvata in `data/catalog/manifest.json` e `data/catalog/sections/*.json` (15 file separati) ed è aggiornabile con `npm run sync:catalog`.
Le schede di studio in italiano risiedono localmente in `docs/study/`.