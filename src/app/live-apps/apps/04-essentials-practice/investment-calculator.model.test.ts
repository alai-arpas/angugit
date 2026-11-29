import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateInvestmentResults,
  DEFAULT_INVESTMENT_INPUT,
} from './investment-calculator.model';

test('calculateInvestmentResults computes exact compound annual growth matching 04-essentials-practice', () => {
  const rows = calculateInvestmentResults({
    initialInvestment: 10000,
    annualInvestment: 1200,
    expectedReturn: 10,
    duration: 2,
  });

  assert.equal(rows.length, 2);
  // Year 1: interest = 1000, end = 12200, invested = 11200, totalInterest = 1000
  assert.equal(rows[0]?.year, 1);
  assert.equal(rows[0]?.interest, 1000);
  assert.equal(rows[0]?.valueEndOfYear, 12200);
  assert.equal(rows[0]?.totalInterest, 1000);
  assert.equal(rows[0]?.totalAmountInvested, 11200);

  // Year 2: interest = 1220, end = 14620, invested = 12400, totalInterest = 2220
  assert.equal(rows[1]?.year, 2);
  assert.equal(rows[1]?.interest, 1220);
  assert.equal(rows[1]?.valueEndOfYear, 14620);
  assert.equal(rows[1]?.totalInterest, 2220);
  assert.equal(rows[1]?.totalAmountInvested, 12400);
});

test('calculateInvestmentResults rejects invalid duration or negative principal', () => {
  assert.deepEqual(
    calculateInvestmentResults({ ...DEFAULT_INVESTMENT_INPUT, duration: 0 }),
    [],
  );
  assert.deepEqual(
    calculateInvestmentResults({ ...DEFAULT_INVESTMENT_INPUT, initialInvestment: -500 }),
    [],
  );
});
