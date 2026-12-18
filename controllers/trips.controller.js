const tripsService = require('../services/trips.service');

const MESSAGES = {
  created: 'Trip created successfully.',
  updated: 'Trip updated successfully.',
  deleted: 'Trip deleted successfully.'
};

async function listPage(req, res) {
  const result = await tripsService.list(req.query);
  res.render('trips/list', {
    title: 'Trips',
    trips: result.items,
    total: result.total,
    totalPages: result.totalPages,
    filters: result.filters,
    statuses: tripsService.ALLOWED_STATUSES,
    message: MESSAGES[req.query.msg] || null
  });
}

async function showNewForm(req, res) {
  res.render('trips/form', {
    title: 'New Trip',
    action: '/trips',
    submitLabel: 'Create Trip',
    trip: { status: 'planned', tollCosts: 0, passengers: 2 },
    errors: {}
  });
}

async function createTrip(req, res) {
  try {
    const trip = await tripsService.create(req.validated);
    res.redirect(303, `/trips/${trip.id}?msg=created`);
  } catch (err) {
    err.values = req.body;
    err.isForm = true;
    throw err;
  }
}

async function showPage(req, res) {
  res.render('trips/show', {
    title: req.item.title,
    trip: req.item,
    message: MESSAGES[req.query.msg] || null
  });
}

async function showEditForm(req, res) {
  res.render('trips/form', {
    title: `Edit: ${req.item.title}`,
    action: `/trips/${req.item.id}`,
    submitLabel: 'Save Changes',
    trip: req.item,
    errors: {}
  });
}

async function updateTrip(req, res) {
  try {
    const updated = await tripsService.update(req.item, req.validated);
    res.redirect(303, `/trips/${updated.id}?msg=updated`);
  } catch (err) {
    err.values = req.body;
    err.isForm = true;
    throw err;
  }
}

async function deleteTrip(req, res) {
  await tripsService.remove(req.item.id);
  res.redirect(303, '/trips?msg=deleted');
}

async function listJson(req, res) {
  const result = await tripsService.list(req.query);
  res.json(result.items);
}

async function showJson(req, res) {
  res.json(req.item);
}

module.exports = {
  listPage,
  showNewForm,
  createTrip,
  showPage,
  showEditForm,
  updateTrip,
  deleteTrip,
  listJson,
  showJson
};
