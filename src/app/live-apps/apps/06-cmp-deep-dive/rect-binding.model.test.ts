import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHILD_RESET_RECT_SIZE,
  clampRectSize,
  computeRectArea,
  MAX_RECT_HEIGHT,
  MAX_RECT_WIDTH,
  MIN_RECT_PX,
} from './rect-binding.model';

test('clampRectSize bounds width and height within safe canvas limits', () => {
  assert.deepEqual(clampRectSize(10, 15), { width: MIN_RECT_PX, height: MIN_RECT_PX });
  assert.deepEqual(clampRectSize(999, 999), { width: MAX_RECT_WIDTH, height: MAX_RECT_HEIGHT });
  assert.deepEqual(clampRectSize(180.6, 120.2), { width: 181, height: 120 });
});

test('computeRectArea returns exact pixel area for child reset dimensions', () => {
  assert.equal(computeRectArea(CHILD_RESET_RECT_SIZE), 20000);
});
