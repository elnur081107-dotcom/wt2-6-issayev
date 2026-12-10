import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calculateRoadTrip } from "../lib/calculator.js";

describe("calculateRoadTrip", () => {
  it("calculates typical road trip values accurately", () => {
    const res = calculateRoadTrip({
      distance: 200,
      consumption: 8,
      fuelPrice: 250,
      passengers: 2,
      tollCosts: 1000
    });

    assert.equal(res.fuelNeeded, 16);
    assert.equal(res.totalCost, 5000);
    assert.equal(res.costPerPassenger, 2500);
    assert.equal(res.roundTripCost, 10000);
    assert.equal(res.category, "budget");
  });

  it("handles zero toll costs and single passenger", () => {
    const res = calculateRoadTrip({
      distance: 100,
      consumption: 10,
      fuelPrice: 300,
      passengers: 1,
      tollCosts: 0
    });

    assert.equal(res.fuelNeeded, 10);
    assert.equal(res.totalCost, 3000);
    assert.equal(res.costPerPassenger, 3000);
    assert.equal(res.roundTripCost, 6000);
    assert.equal(res.category, "budget");
  });

  it("handles boundary around 15000 KZT", () => {
    const res = calculateRoadTrip({
      distance: 300,
      consumption: 10,
      fuelPrice: 500,
      passengers: 3,
      tollCosts: 0
    });

    assert.equal(res.totalCost, 15000);
    assert.equal(res.category, "medium");
  });

  it("handles expensive category above 50000 KZT", () => {
    const res = calculateRoadTrip({
      distance: 1000,
      consumption: 12,
      fuelPrice: 500,
      passengers: 4,
      tollCosts: 2000
    });

    assert.equal(res.totalCost, 62000);
    assert.equal(res.category, "expensive");
  });

  it("does not round intermediate fuel liters before multiplying", () => {
    const res = calculateRoadTrip({
      distance: 100,
      consumption: 7.5,
      fuelPrice: 200,
      passengers: 2,
      tollCosts: 0
    });

    assert.equal(res.fuelNeeded, 7.5);
    assert.equal(res.totalCost, 1500);
    assert.equal(res.costPerPassenger, 750);
  });

  it("computes roundTripCost as double fuel and tolls", () => {
    const res = calculateRoadTrip({
      distance: 150,
      consumption: 6,
      fuelPrice: 400,
      passengers: 3,
      tollCosts: 500
    });

    assert.equal(res.totalCost, 4100);
    assert.equal(res.roundTripCost, 8200);
  });
});
