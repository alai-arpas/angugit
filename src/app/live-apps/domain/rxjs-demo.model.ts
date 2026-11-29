export type RxStreamSource = 'clickCount$' | 'interval$' | 'customInterval$';

export interface RxEmissionEntry {
  readonly id: number;
  readonly source: RxStreamSource;
  readonly kind: 'next' | 'complete';
  readonly payload: string;
  readonly timestamp: string;
}

export function transformStreamTick(tick: number, multiplier: number): number {
  return tick * multiplier;
}

export function appendEmissionLog(
  current: readonly RxEmissionEntry[],
  entry: RxEmissionEntry,
  maxEntries = 10,
): readonly RxEmissionEntry[] {
  return [entry, ...current].slice(0, maxEntries);
}
