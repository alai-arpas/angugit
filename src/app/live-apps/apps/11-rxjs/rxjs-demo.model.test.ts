import assert from 'node:assert/strict';
import test from 'node:test';
import { appendEmissionLog, RxEmissionEntry, transformStreamTick } from './rxjs-demo.model';

test('transformStreamTick multiplies stream emissions cleanly', () => {
  assert.equal(transformStreamTick(0, 2), 0);
  assert.equal(transformStreamTick(5, 2), 10);
  assert.equal(transformStreamTick(4, 3), 12);
});

test('appendEmissionLog prepends newest emissions and caps log length', () => {
  let log: readonly RxEmissionEntry[] = [];
  for (let i = 1; i <= 5; i++) {
    log = appendEmissionLog(
      log,
      { id: i, source: 'interval$', kind: 'next', payload: `${i}`, timestamp: '10:00:00' },
      3,
    );
  }
  assert.equal(log.length, 3);
  assert.equal(log[0].id, 5);
  assert.equal(log[2].id, 3);
});
