import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';
import { HttpInspectorStore } from '../application/http-inspector.store';

function estimatePayloadBytes(body: unknown): number {
  if (body == null) return 0;
  if (typeof body === 'string') return body.length;
  try {
    return JSON.stringify(body).length;
  } catch {
    return 0;
  }
}

export const httpInspectorInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(HttpInspectorStore);
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return next(req).pipe(
    tap({
      next: (event) => {
        if (event instanceof HttpResponse) {
          const elapsed = Math.max(
            1,
            Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt)
          );
          store.recordTrace({
            method: req.method,
            url: req.urlWithParams,
            status: event.status,
            ok: event.status >= 200 && event.status < 400,
            durationMs: elapsed,
            payloadBytes: estimatePayloadBytes(event.body),
          });
        }
      },
      error: (err: unknown) => {
        const elapsed = Math.max(
          1,
          Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt)
        );
        const status = err instanceof HttpErrorResponse ? err.status : 0;
        store.recordTrace({
          method: req.method,
          url: req.urlWithParams,
          status,
          ok: false,
          durationMs: elapsed,
          payloadBytes: err instanceof HttpErrorResponse ? estimatePayloadBytes(err.error) : 0,
        });
      },
    })
  );
};
