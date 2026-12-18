const tripsService = require('../services/trips.service');

async function loadItem(req, res, next) {
  const trip = await tripsService.getById(req.params.id);
  if (!trip) {
    const err = new Error(`Trip with id "${req.params.id}" not found`);
    err.status = 404;
    err.name = 'NotFound';
    return next(err);
  }
  req.item = trip;
  res.locals.item = trip;
  next();
}

module.exports = loadItem;
