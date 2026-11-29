import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeOfferProgressPercent,
  computeOfferRemainingSeconds,
  OFFER_DURATION_SECONDS,
} from './defer-demo.model';

test('computeOfferProgressPercent and computeOfferRemainingSeconds bound countdown cleanly', () => {
  assert.equal(computeOfferProgressPercent(0, OFFER_DURATION_SECONDS), 100);
  assert.equal(computeOfferProgressPercent(15, OFFER_DURATION_SECONDS), 50);
  assert.equal(computeOfferProgressPercent(45, OFFER_DURATION_SECONDS), 0);
  assert.equal(computeOfferRemainingSeconds(0, 30), 30);
  assert.equal(computeOfferRemainingSeconds(12, 30), 18);
  assert.equal(computeOfferRemainingSeconds(40, 30), 0);
});
