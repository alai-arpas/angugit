import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBreadcrumbs,
  clampZoom,
  computeEdgeGeometry,
  MAX_ZOOM,
  MIN_ZOOM,
  resolveActiveGraph,
} from './diagram.model';
import { ANGULAR_DIAGRAMS } from './angular-diagrams.data';

test('includes all 5 required Angular course diagrams with unique ids', () => {
  assert.equal(ANGULAR_DIAGRAMS.length, 5);
  const ids = new Set(ANGULAR_DIAGRAMS.map((d) => d.id));
  assert.equal(ids.size, 5);
});

test('clampZoom respects minimum and maximum bounds', () => {
  assert.equal(clampZoom(0.1), MIN_ZOOM);
  assert.equal(clampZoom(3.5), MAX_ZOOM);
  assert.equal(clampZoom(1.25), 1.25);
  assert.equal(clampZoom(Number.NaN), 1);
});

test('resolveActiveGraph and buildBreadcrumbs navigate drill-down sub-graphs', () => {
  const root = ANGULAR_DIAGRAMS[0].root;
  assert.equal(resolveActiveGraph(root, []).id, root.id);

  const drilled = resolveActiveGraph(root, ['bootstrap']);
  assert.equal(drilled.id, 'bootstrap-layers');

  const crumbs = buildBreadcrumbs(root, ['bootstrap']);
  assert.equal(crumbs.length, 2);
  assert.equal(crumbs[0].nodeId, null);
  assert.equal(crumbs[1].nodeId, 'bootstrap');
});

test('computeEdgeGeometry returns a valid SVG cubic bezier path', () => {
  const root = ANGULAR_DIAGRAMS[0].root;
  const geom = computeEdgeGeometry(root.nodes[0], root.nodes[1]);
  assert.ok(geom.pathD.startsWith('M '));
  assert.ok(geom.pathD.includes(' C '));
  assert.equal(Number.isFinite(geom.labelX), true);
  assert.equal(Number.isFinite(geom.labelY), true);
});
