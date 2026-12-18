const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateTrip, roundMoney } = require('../lib/calculator');

test('calculates trip fuel and total costs accurately', () => {
  const result = calculateTrip({
    distance: 250,
    consumption: 8.5,
    fuelPrice: 250,
    passengers: 2,
    tollCosts: 1000
  });

  assert.equal(result.fuelLiters, 21.25);
  assert.equal(result.fuelCost, 5312.5);
  assert.equal(result.totalCost, 6312.5);
  assert.equal(result.costPerPassenger, 3156.25);
});

test('roundMoney rounds to two decimals', () => {
  assert.equal(roundMoney(123.4567), 123.46);
});

test('rejects invalid distance or passengers', () => {
  assert.throws(() => calculateTrip({ distance: -10, consumption: 8, fuelPrice: 240, passengers: 2 }));
  assert.throws(() => calculateTrip({ distance: 100, consumption: 8, fuelPrice: 240, passengers: 0 }));
});
