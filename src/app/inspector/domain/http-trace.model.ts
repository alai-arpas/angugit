export interface HttpTraceEntry {
  id: number;
  method: string;
  url: string;
  status: number;
  ok: boolean;
  durationMs: number;
  payloadBytes: number;
  timestamp: string;
}

export interface HttpTraceSummary {
  total: number;
  errors: number;
  avgDurationMs: number;
}

export function summarizeHttpTraces(entries: readonly HttpTraceEntry[]): HttpTraceSummary {
  if (entries.length === 0) {
    return { total: 0, errors: 0, avgDurationMs: 0 };
  }
  const errors = entries.filter((e) => !e.ok).length;
  const totalMs = entries.reduce((acc, e) => acc + e.durationMs, 0);
  return {
    total: entries.length,
    errors,
    avgDurationMs: Math.round(totalMs / entries.length),
  };
}
