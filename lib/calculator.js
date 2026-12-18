function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

function calculateTrip(input) {
  const distance = Number(input.distance);
  const consumption = Number(input.consumption);
  const fuelPrice = Number(input.fuelPrice);
  const passengers = Number(input.passengers);
  const tollCosts = Number(input.tollCosts || 0);

  if (!Number.isFinite(distance) || distance <= 0) {
    throw new Error('Distance must be a positive number');
  }
  if (!Number.isFinite(consumption) || consumption <= 0) {
    throw new Error('Consumption must be a positive number');
  }
  if (!Number.isFinite(fuelPrice) || fuelPrice <= 0) {
    throw new Error('Fuel price must be a positive number');
  }
  if (!Number.isInteger(passengers) || passengers < 1) {
    throw new Error('Passengers must be an integer >= 1');
  }
  if (!Number.isFinite(tollCosts) || tollCosts < 0) {
    throw new Error('Toll costs must be a non-negative number');
  }

  const fuelLiters = roundMoney((distance / 100) * consumption);
  const fuelCost = roundMoney(fuelLiters * fuelPrice);
  const totalCost = roundMoney(fuelCost + tollCosts);
  const costPerPassenger = roundMoney(totalCost / passengers);

  return {
    distance,
    consumption,
    fuelPrice,
    passengers,
    tollCosts,
    fuelLiters,
    fuelCost,
    totalCost,
    costPerPassenger
  };
}

module.exports = { calculateTrip, roundMoney };
