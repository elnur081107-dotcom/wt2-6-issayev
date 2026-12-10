function round2(value) {
  return Math.round(value * 100) / 100;
}

export function calculateRoadTrip(input) {
  const distance = Number(input.distance);
  const consumption = Number(input.consumption);
  const fuelPrice = Number(input.fuelPrice);
  const passengers = Number(input.passengers);
  const tollCosts = Number(input.tollCosts);

  const fuelNeededExact = (distance / 100) * consumption;
  const fuelCostExact = fuelNeededExact * fuelPrice;
  const totalCostExact = fuelCostExact + tollCosts;
  const costPerPassengerExact = totalCostExact / passengers;
  const roundTripCostExact = fuelNeededExact * 2 * fuelPrice + tollCosts * 2;

  let category = "medium";
  let categoryLabel = "Medium trip";

  if (totalCostExact < 15000) {
    category = "budget";
    categoryLabel = "Budget trip";
  } else if (totalCostExact > 50000) {
    category = "expensive";
    categoryLabel = "High-cost trip";
  }

  return {
    fuelNeeded: round2(fuelNeededExact),
    totalCost: round2(totalCostExact),
    costPerPassenger: round2(costPerPassengerExact),
    roundTripCost: round2(roundTripCostExact),
    category,
    categoryLabel
  };
}
