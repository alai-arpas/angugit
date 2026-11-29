import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyCdCycle,
  INITIAL_CD_COUNTS,
  sumCdChecks,
} from './change-detection-demo.model';

test('applyCdCycle isolates signal updates in onpush-zoneless mode and ignores noop timers', () => {
  const step1 = applyCdCycle(INITIAL_CD_COUNTS, 'onpush-zoneless', 'counter');
  assert.deepEqual(step1.evaluated, ['counter']);
  assert.equal(step1.nextCounts.counter, 2);
  assert.equal(step1.nextCounts['messages-list'], 1);

  const step2 = applyCdCycle(step1.nextCounts, 'onpush-zoneless', 'noop-timer');
  assert.deepEqual(step2.evaluated, []);
  assert.equal(sumCdChecks(step2.nextCounts), sumCdChecks(step1.nextCounts));
});

test('applyCdCycle re-evaluates all 6 components in default-zonejs mode on every event', () => {
  const step = applyCdCycle(INITIAL_CD_COUNTS, 'default-zonejs', 'noop-timer');
  assert.equal(step.evaluated.length, 6);
  assert.equal(sumCdChecks(step.nextCounts), 12);
});
