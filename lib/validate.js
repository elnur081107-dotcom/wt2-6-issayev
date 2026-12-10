function parseStrictNumber(raw) {
  if (typeof raw !== "string") {
    return null;
  }
  const trimmed = raw.trim();
  if (trimmed === "" || !/^[+-]?(\d+(\.\d+)?|\.\d+)$/.test(trimmed)) {
    return null;
  }
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

export function validateTripInput(rawInput = {}) {
  const errors = {};
  const values = {
    distance: typeof rawInput.distance === "string" ? rawInput.distance.trim() : "",
    consumption: typeof rawInput.consumption === "string" ? rawInput.consumption.trim() : "",
    fuelPrice: typeof rawInput.fuelPrice === "string" ? rawInput.fuelPrice.trim() : "",
    passengers: typeof rawInput.passengers === "string" ? rawInput.passengers.trim() : "",
    tollCosts: typeof rawInput.tollCosts === "string" ? rawInput.tollCosts.trim() : ""
  };

  const distance = parseStrictNumber(values.distance);
  if (distance === null || distance <= 0 || distance > 10000) {
    errors.distance = "Distance must be a number between 0.1 and 10000 km";
  }

  const consumption = parseStrictNumber(values.consumption);
  if (consumption === null || consumption <= 0 || consumption > 100) {
    errors.consumption = "Consumption must be a number between 0.1 and 100 L/100 km";
  }

  const fuelPrice = parseStrictNumber(values.fuelPrice);
  if (fuelPrice === null || fuelPrice <= 0 || fuelPrice > 5000) {
    errors.fuelPrice = "Fuel price must be a number between 1 and 5000 KZT/L";
  }

  const passengers = parseStrictNumber(values.passengers);
  if (passengers === null || !Number.isInteger(passengers) || passengers < 1 || passengers > 50) {
    errors.passengers = "Passengers must be an integer between 1 and 50";
  }

  const tollCosts = parseStrictNumber(values.tollCosts);
  if (tollCosts === null || tollCosts < 0 || tollCosts > 1000000) {
    errors.tollCosts = "Toll costs must be a number between 0 and 1000000 KZT";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, values, errors };
  }

  return {
    ok: true,
    values: {
      distance,
      consumption,
      fuelPrice,
      passengers,
      tollCosts
    },
    errors: {}
  };
}
