const crypto = require('crypto');
const repository = require('../models/trips.repository');
const { calculateTrip } = require('../lib/calculator');

const ALLOWED_STATUSES = ['planned', 'completed', 'cancelled'];
const ALLOWED_SORTS = ['distance', 'totalCost', 'createdAt', 'title'];
const ALLOWED_ORDERS = ['asc', 'desc'];

const tripSchema = {
  title: { type: 'string', label: 'Title', required: true, min: 2, max: 120 },
  origin: { type: 'string', label: 'Origin', required: true, min: 2, max: 80 },
  destination: { type: 'string', label: 'Destination', required: true, min: 2, max: 80 },
  distance: { type: 'number', label: 'Distance (km)', required: true, min: 1, max: 20000 },
  consumption: { type: 'number', label: 'Fuel consumption (L/100km)', required: true, min: 1, max: 60 },
  fuelPrice: { type: 'number', label: 'Fuel price', required: true, min: 1, max: 5000 },
  passengers: { type: 'integer', label: 'Passengers', required: true, min: 1, max: 60 },
  tollCosts: { type: 'number', label: 'Toll costs', required: false, min: 0, max: 500000, default: 0 },
  status: { type: 'enum', label: 'Status', required: true, values: ALLOWED_STATUSES },
  tripDate: { type: 'date', label: 'Trip date', required: false, default: '' },
  notes: { type: 'string', label: 'Notes', required: false, min: 0, max: 500, default: '' }
};

function createHttpError(status, name, message, fieldErrors) {
  const err = new Error(message);
  err.status = status;
  err.name = name;
  if (fieldErrors) {
    err.errors = fieldErrors;
  }
  return err;
}

function validateListQuery(query = {}) {
  const q = query.q ? String(query.q).trim() : '';
  const status = query.status ? String(query.status).trim() : '';
  const sort = query.sort ? String(query.sort).trim() : 'createdAt';
  const order = query.order ? String(query.order).trim().toLowerCase() : 'desc';
  const page = query.page ? Number(query.page) : 1;
  const limit = query.limit ? Number(query.limit) : 10;

  if (status && !ALLOWED_STATUSES.includes(status)) {
    throw createHttpError(400, 'BadRequest', `Invalid status filter: ${status}`);
  }
  if (!ALLOWED_SORTS.includes(sort)) {
    throw createHttpError(400, 'BadRequest', `Invalid sort field: ${sort}`);
  }
  if (!ALLOWED_ORDERS.includes(order)) {
    throw createHttpError(400, 'BadRequest', `Invalid sort order: ${order}`);
  }
  if (!Number.isInteger(page) || page < 1) {
    throw createHttpError(400, 'BadRequest', 'Page must be a positive integer');
  }
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    throw createHttpError(400, 'BadRequest', 'Limit must be an integer between 1 and 50');
  }

  return { q, status, sort, order, page, limit };
}

async function list(query = {}) {
  const filters = validateListQuery(query);
  let items = await repository.findAll();

  if (filters.q) {
    const needle = filters.q.toLowerCase();
    items = items.filter((item) =>
      [item.title, item.origin, item.destination, item.notes || '']
        .some((val) => String(val).toLowerCase().includes(needle))
    );
  }

  if (filters.status) {
    items = items.filter((item) => item.status === filters.status);
  }

  items.sort((a, b) => {
    const av = a[filters.sort];
    const bv = b[filters.sort];
    let cmp = 0;
    if (typeof av === 'number' && typeof bv === 'number') {
      cmp = av - bv;
    } else {
      cmp = String(av).localeCompare(String(bv));
    }
    return filters.order === 'asc' ? cmp : -cmp;
  });

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / filters.limit));
  const start = (filters.page - 1) * filters.limit;
  const paginated = items.slice(start, start + filters.limit);

  return { items: paginated, total, totalPages, filters };
}

async function getById(id) {
  return repository.findById(id);
}

async function ensureUniqueTitle(title, excludeId = null) {
  const all = await repository.findAll();
  const normalized = title.trim().toLowerCase();
  const duplicate = all.find(
    (item) => item.title.trim().toLowerCase() === normalized && item.id !== excludeId
  );
  if (duplicate) {
    const err = createHttpError(
      409,
      'Conflict',
      `A trip with title "${title}" already exists`,
      { title: 'A trip with this title already exists' }
    );
    err.isForm = true;
    throw err;
  }
}

async function create(data) {
  await ensureUniqueTitle(data.title);
  const calc = calculateTrip(data);
  const now = new Date().toISOString();
  const trip = {
    id: crypto.randomUUID(),
    title: data.title,
    origin: data.origin,
    destination: data.destination,
    distance: calc.distance,
    consumption: calc.consumption,
    fuelPrice: calc.fuelPrice,
    passengers: calc.passengers,
    tollCosts: calc.tollCosts,
    fuelLiters: calc.fuelLiters,
    fuelCost: calc.fuelCost,
    totalCost: calc.totalCost,
    costPerPassenger: calc.costPerPassenger,
    status: data.status,
    tripDate: data.tripDate || now.slice(0, 10),
    notes: data.notes || '',
    createdAt: now,
    updatedAt: now
  };
  return repository.create(trip);
}

async function update(existing, data) {
  await ensureUniqueTitle(data.title, existing.id);
  const calc = calculateTrip(data);
  const updated = {
    ...existing,
    title: data.title,
    origin: data.origin,
    destination: data.destination,
    distance: calc.distance,
    consumption: calc.consumption,
    fuelPrice: calc.fuelPrice,
    passengers: calc.passengers,
    tollCosts: calc.tollCosts,
    fuelLiters: calc.fuelLiters,
    fuelCost: calc.fuelCost,
    totalCost: calc.totalCost,
    costPerPassenger: calc.costPerPassenger,
    status: data.status,
    tripDate: data.tripDate || existing.tripDate,
    notes: data.notes || '',
    updatedAt: new Date().toISOString()
  };
  return repository.update(existing.id, updated);
}

async function remove(id) {
  return repository.remove(id);
}

module.exports = {
  tripSchema,
  ALLOWED_STATUSES,
  ALLOWED_SORTS,
  ALLOWED_ORDERS,
  list,
  getById,
  create,
  update,
  remove
};
