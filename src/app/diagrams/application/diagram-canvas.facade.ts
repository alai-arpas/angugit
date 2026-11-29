import { computed, Injectable, signal } from '@angular/core';
import { ANGULAR_DIAGRAMS } from '../domain/angular-diagrams.data';
import {
  buildBreadcrumbs,
  clampZoom,
  computeEdgeGeometry,
  DiagramBreadcrumb,
  DiagramDefinition,
  DiagramGraph,
  DiagramNode,
  EdgeGeometry,
  resolveActiveGraph,
} from '../domain/diagram.model';

export interface RenderedDiagramEdge {
  id: string;
  label?: string;
  dashed?: boolean;
  geometry: EdgeGeometry;
}

@Injectable({ providedIn: 'root' })
export class DiagramCanvasFacade {
  readonly diagrams: readonly DiagramDefinition[] = ANGULAR_DIAGRAMS;

  private readonly activeDiagramIdState = signal<string>(ANGULAR_DIAGRAMS[0].id);
  private readonly drillPathState = signal<string[]>([]);
  private readonly selectedNodeIdState = signal<string>(ANGULAR_DIAGRAMS[0].root.nodes[0].id);
  private readonly zoomState = signal<number>(1);
  private readonly panXState = signal<number>(0);
  private readonly panYState = signal<number>(0);

  readonly activeDiagramId = this.activeDiagramIdState.asReadonly();
  readonly drillPath = this.drillPathState.asReadonly();
  readonly zoom = this.zoomState.asReadonly();
  readonly panX = this.panXState.asReadonly();
  readonly panY = this.panYState.asReadonly();

  readonly activeDiagram = computed<DiagramDefinition>(() => {
    const id = this.activeDiagramIdState();
    return this.diagrams.find((d) => d.id === id) ?? this.diagrams[0];
  });

  readonly activeGraph = computed<DiagramGraph>(() =>
    resolveActiveGraph(this.activeDiagram().root, this.drillPathState())
  );

  readonly breadcrumbs = computed<DiagramBreadcrumb[]>(() =>
    buildBreadcrumbs(this.activeDiagram().root, this.drillPathState())
  );

  readonly selectedNode = computed<DiagramNode | null>(() => {
    const graph = this.activeGraph();
    const id = this.selectedNodeIdState();
    return graph.nodes.find((n) => n.id === id) ?? graph.nodes[0] ?? null;
  });

  readonly renderedEdges = computed<RenderedDiagramEdge[]>(() => {
    const graph = this.activeGraph();
    const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
    const result: RenderedDiagramEdge[] = [];

    for (const edge of graph.edges) {
      const from = nodeMap.get(edge.from);
      const to = nodeMap.get(edge.to);
      if (!from || !to) continue;
      result.push({
        id: edge.id,
        label: edge.label,
        dashed: edge.dashed,
        geometry: computeEdgeGeometry(from, to),
      });
    }
    return result;
  });

  selectDiagram(diagramId: string): void {
    const found = this.diagrams.find((d) => d.id === diagramId);
    if (!found) return;
    this.activeDiagramIdState.set(found.id);
    this.drillPathState.set([]);
    this.selectedNodeIdState.set(found.root.nodes[0]?.id ?? '');
    this.resetView();
  }

  selectNode(nodeId: string): void {
    this.selectedNodeIdState.set(nodeId);
  }

  drillInto(nodeId: string): void {
    const current = this.activeGraph();
    const target = current.nodes.find((n) => n.id === nodeId);
    if (!target?.drillDownGraph) return;
    this.drillPathState.update((path) => [...path, nodeId]);
    this.selectedNodeIdState.set(target.drillDownGraph.nodes[0]?.id ?? '');
    this.resetView();
  }

  navigateBreadcrumb(index: number): void {
    if (index <= 0) {
      this.drillPathState.set([]);
    } else {
      this.drillPathState.update((path) => path.slice(0, index));
    }
    const graph = this.activeGraph();
    this.selectedNodeIdState.set(graph.nodes[0]?.id ?? '');
    this.resetView();
  }

  zoomIn(): void {
    this.zoomState.update((z) => clampZoom(z + 0.15));
  }

  zoomOut(): void {
    this.zoomState.update((z) => clampZoom(z - 0.15));
  }

  zoomByDelta(delta: number): void {
    this.zoomState.update((z) => clampZoom(z + delta));
  }

  setPan(x: number, y: number): void {
    this.panXState.set(x);
    this.panYState.set(y);
  }

  panBy(dx: number, dy: number): void {
    this.panXState.update((x) => x + dx);
    this.panYState.update((y) => y + dy);
  }

  resetView(): void {
    this.zoomState.set(1);
    this.panXState.set(0);
    this.panYState.set(0);
  }
}
