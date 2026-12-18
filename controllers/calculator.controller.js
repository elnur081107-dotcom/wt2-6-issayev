const { calculateTrip } = require('../lib/calculator');

function parseCalculatorQuery(query) {
  const hasAny = ['distance', 'consumption', 'fuelPrice', 'passengers'].some(
    (k) => query[k] !== undefined && query[k] !== ''
  );
  if (!hasAny) {
    return null;
  }
  return {
    distance: query.distance,
    consumption: query.consumption,
    fuelPrice: query.fuelPrice,
    passengers: query.passengers,
    tollCosts: query.tollCosts === undefined || query.tollCosts === '' ? 0 : query.tollCosts
  };
}

function showCalculator(req, res) {
  const input = parseCalculatorQuery(req.query);
  if (!input) {
    return res.render('calculator', {
      title: 'Road-Trip Calculator',
      values: { distance: '', consumption: '', fuelPrice: '', passengers: 2, tollCosts: 0 },
      result: null,
      error: null
    });
  }

  try {
    const result = calculateTrip(input);
    res.render('calculator', {
      title: 'Road-Trip Calculator',
      values: input,
      result,
      error: null
    });
  } catch (err) {
    res.status(400).render('calculator', {
      title: 'Road-Trip Calculator',
      values: input,
      result: null,
      error: err.message
    });
  }
}

function calculateJson(req, res, next) {
  const input = {
    distance: req.query.distance,
    consumption: req.query.consumption,
    fuelPrice: req.query.fuelPrice,
    passengers: req.query.passengers,
    tollCosts: req.query.tollCosts === undefined || req.query.tollCosts === '' ? 0 : req.query.tollCosts
  };

  try {
    const result = calculateTrip(input);
    res.json(result);
  } catch (err) {
    err.status = 400;
    err.name = 'BadRequest';
    next(err);
  }
}

module.exports = { showCalculator, calculateJson };
