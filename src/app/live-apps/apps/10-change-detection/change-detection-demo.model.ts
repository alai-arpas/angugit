export type ChangeDetectionMode = 'onpush-zoneless' | 'default-zonejs';

export type CdNodeId =
  | 'app'
  | 'counter'
  | 'info-message'
  | 'messages'
  | 'new-message'
  | 'messages-list';

export type CdTriggerSource = 'counter' | 'info-log' | 'add-message' | 'noop-timer';

export interface CdNodeCounts {
  readonly app: number;
  readonly counter: number;
  readonly 'info-message': number;
  readonly messages: number;
  readonly 'new-message': number;
  readonly 'messages-list': number;
}

export const INITIAL_CD_COUNTS: CdNodeCounts = {
  app: 1,
  counter: 1,
  'info-message': 1,
  messages: 1,
  'new-message': 1,
  'messages-list': 1,
};

const ALL_NODES: readonly CdNodeId[] = [
  'app',
  'counter',
  'info-message',
  'messages',
  'new-message',
  'messages-list',
];

export function computeEvaluatedNodes(
  mode: ChangeDetectionMode,
  source: CdTriggerSource,
): readonly CdNodeId[] {
  if (mode === 'default-zonejs') {
    return ALL_NODES;
  }

  switch (source) {
    case 'counter':
      return ['counter'];
    case 'info-log':
      return ['info-message'];
    case 'add-message':
      return ['new-message', 'messages-list'];
    case 'noop-timer':
      return [];
  }
}

export function applyCdCycle(
  current: CdNodeCounts,
  mode: ChangeDetectionMode,
  source: CdTriggerSource,
): { nextCounts: CdNodeCounts; evaluated: readonly CdNodeId[] } {
  const evaluated = computeEvaluatedNodes(mode, source);
  const next: Record<CdNodeId, number> = { ...current };
  for (const nodeId of evaluated) {
    next[nodeId] += 1;
  }
  return { nextCounts: next, evaluated };
}

export function sumCdChecks(counts: CdNodeCounts): number {
  return ALL_NODES.reduce((acc, id) => acc + counts[id], 0);
}
