import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeHttpTraces } from './http-trace.model';

test('summarizeHttpTraces computes counts, errors, and average duration', () => {
  assert.deepEqual(summarizeHttpTraces([]), {
    total: 0,
    errors: 0,
    avgDurationMs: 0,
  });

  const summary = summarizeHttpTraces([
    {
      id: 1,
      method: 'GET',
      url: '/api/catalog',
      status: 200,
      ok: true,
      durationMs: 12,
      payloadBytes: 1024,
      timestamp: '10:00:00',
    },
    {
      id: 2,
      method: 'GET',
      url: '/api/files?path=bad',
      status: 403,
      ok: false,
      durationMs: 4,
      payloadBytes: 80,
      timestamp: '10:00:01',
    },
  ]);

  assert.deepEqual(summary, {
    total: 2,
    errors: 1,
    avgDurationMs: 8,
  });
});
