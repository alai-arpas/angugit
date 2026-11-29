/**
 * @file Bootstrap del backend NestJS (`angugit`).
 * @layer Composition Root / HTTP Infrastructure
 *
 * Responsabilità:
 * - Inizializza l'applicazione NestJS su Express a partire da {@link AppModule}.
 * - Applica header HTTP difensivi (`X-Content-Type-Options`, `Referrer-Policy`).
 * - Serve il bundle Angular compilato (`dist/web/browser`) con fallback SPA
 *   che lascia passare intatte tutte le rotte `/api/*`.
 */
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as express from 'express';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { AppModule } from './app.module';

/** Avvia il server HTTP NestJS sulla porta `PORT` (default `3000`) e interfaccia `0.0.0.0`. */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  // Header difensivi di base applicati a tutte le risposte API e statiche.
  app.use((_req: express.Request, res: express.Response, next: express.NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });

  const webDistDir = path.resolve(process.cwd(), 'dist', 'web', 'browser');
  const indexHtmlPath = path.join(webDistDir, 'index.html');

  if (fs.existsSync(webDistDir)) {
    app.use(
      express.static(webDistDir, {
        index: false,
        maxAge: '1h',
      })
    );
  }

  const expressInstance = app.getHttpAdapter().getInstance();
  expressInstance.use(
    (req: express.Request, res: express.Response, next: express.NextFunction) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/') || req.path === '/api') {
        next();
        return;
      }
      if (fs.existsSync(indexHtmlPath)) {
        res.sendFile(indexHtmlPath);
        return;
      }
      res.status(503).send('Angular bundle non ancora compilato. Esegui npm run build.');
    }
  );

  const port = Number.parseInt(process.env['PORT'] ?? '3000', 10) || 3000;
  await app.listen(port, '0.0.0.0');
  console.log(`Angular Learning Hub (NestJS) listening on http://0.0.0.0:${port}`);
}

bootstrap();
