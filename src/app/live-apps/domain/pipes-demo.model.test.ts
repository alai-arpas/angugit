import assert from 'node:assert/strict';
import test from 'node:test';
import { formatTemperature, INITIAL_HISTORIC_TEMPERATURES, sortTemperatures } from './pipes-demo.model';

test('formatTemperature converts between Celsius and Fahrenheit with 2 decimal precision', () => {
  assert.equal(formatTemperature(0, 'cel', 'fah'), '32.00 °F');
  assert.equal(formatTemperature(72.1209001, 'fah', 'cel'), '22.29 °C');
  assert.equal(formatTemperature(4.2749812, 'cel'), '4.27 °C');
  assert.equal(formatTemperature(65.0775238, 'fah'), '65.08 °F');
});

test('sortTemperatures orders numeric readings immutably in ascending or descending order', () => {
  const asc = sortTemperatures(INITIAL_HISTORIC_TEMPERATURES, 'asc');
  const desc = sortTemperatures(INITIAL_HISTORIC_TEMPERATURES, 'desc');

  assert.equal(asc[0], -12);
  assert.equal(asc[asc.length - 1], 37);
  assert.equal(desc[0], 37);
  assert.equal(desc[desc.length - 1], -12);
  assert.equal(INITIAL_HISTORIC_TEMPERATURES[0], 25);
});
