import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addPlaceOptimistically,
  DEMO_PLACES,
  removePlaceOptimistically,
} from './places-demo.model';

test('addPlaceOptimistically appends unique places without duplicates', () => {
  const initial = [DEMO_PLACES[0]];
  const added = addPlaceOptimistically(initial, DEMO_PLACES[1]);
  assert.equal(added.length, 2);
  const duplicate = addPlaceOptimistically(added, DEMO_PLACES[1]);
  assert.equal(duplicate.length, 2);
});

test('removePlaceOptimistically removes matching place id immutably', () => {
  const initial = [DEMO_PLACES[0], DEMO_PLACES[1]];
  const next = removePlaceOptimistically(initial, DEMO_PLACES[0].id);
  assert.equal(next.length, 1);
  assert.equal(next[0].id, DEMO_PLACES[1].id);
  assert.equal(initial.length, 2);
});
