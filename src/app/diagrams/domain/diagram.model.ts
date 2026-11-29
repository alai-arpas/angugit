export type DiagramNodeTone = 'crimson' | 'indigo' | 'slate' | 'emerald' | 'amber';

export interface DiagramFileLink {
  label: string;
  repoPath: string;
}

export interface DiagramNode {
  id: string;
  label: string;
  kicker: string;
  summary: string;
  details: string;
  takeaways: string[];
  x: number;
  y: number;
  width: number;
  height: number;
  tone: DiagramNodeTone;
  fileLinks: DiagramFileLink[];
  studyDocSlug?: string;
  drillDownGraph?: DiagramGraph;
}

export interface DiagramEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  dashed?: boolean;
}

export interface DiagramGraph {
  id: string;
  title: string;
  subtitle: string;
  canvasWidth: number;
  canvasHeight: number;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export interface DiagramDefinition {
  id: string;
  shortTitle: string;
  category: string;
  root: DiagramGraph;
}

export interface DiagramBreadcrumb {
  nodeId: string | null;
  label: string;
}

export const MIN_ZOOM = 0.55;
export const MAX_ZOOM = 1.85;

export function clampZoom(scale: number): number {
  if (!Number.isFinite(scale)) return 1;
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number(scale.toFixed(2))));
}

export function resolveActiveGraph(
  root: DiagramGraph,
  drillPath: readonly string[]
): DiagramGraph {
  let current = root;
  for (const nodeId of drillPath) {
    const match = current.nodes.find((n) => n.id === nodeId);
    if (!match?.drillDownGraph) {
      break;
    }
    current = match.drillDownGraph;
  }
  return current;
}

export function buildBreadcrumbs(
  root: DiagramGraph,
  drillPath: readonly string[]
): DiagramBreadcrumb[] {
  const crumbs: DiagramBreadcrumb[] = [{ nodeId: null, label: root.title }];
  let current = root;
  for (const nodeId of drillPath) {
    const match = current.nodes.find((n) => n.id === nodeId);
    if (!match?.drillDownGraph) break;
    crumbs.push({ nodeId, label: match.drillDownGraph.title });
    current = match.drillDownGraph;
  }
  return crumbs;
}

export interface EdgeGeometry {
  pathD: string;
  labelX: number;
  labelY: number;
}

export function computeEdgeGeometry(from: DiagramNode, to: DiagramNode): EdgeGeometry {
  const fromCenterX = from.x + from.width / 2;
  const fromCenterY = from.y + from.height / 2;
  const toCenterX = to.x + to.width / 2;
  const toCenterY = to.y + to.height / 2;

  const dx = toCenterX - fromCenterX;
  const dy = toCenterY - fromCenterY;

  let startX = fromCenterX;
  let startY = fromCenterY;
  let endX = toCenterX;
  let endY = toCenterY;

  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx >= 0) {
      startX = from.x + from.width;
      endX = to.x;
    } else {
      startX = from.x;
      endX = to.x + to.width;
    }
    const midX = (startX + endX) / 2;
    const pathD = `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`;
    return {
      pathD,
      labelX: midX,
      labelY: (startY + endY) / 2 - 10,
    };
  }

  if (dy >= 0) {
    startY = from.y + from.height;
    endY = to.y;
  } else {
    startY = from.y;
    endY = to.y + to.height;
  }
  const midY = (startY + endY) / 2;
  const pathD = `M ${startX} ${startY} C ${startX} ${midY}, ${endX} ${midY}, ${endX} ${endY}`;
  return {
    pathD,
    labelX: (startX + endX) / 2,
    labelY: midY - 8,
  };
}
