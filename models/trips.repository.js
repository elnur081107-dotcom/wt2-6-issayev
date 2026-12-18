const fs = require('fs/promises');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'trips.json');

async function readAll() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf-8');
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

async function writeAll(items) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

async function findAll() {
  return readAll();
}

async function findById(id) {
  const items = await readAll();
  return items.find((item) => item.id === id) || null;
}

async function create(item) {
  const items = await readAll();
  items.unshift(item);
  await writeAll(items);
  return item;
}

async function update(id, updatedItem) {
  const items = await readAll();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) {
    return null;
  }
  items[index] = updatedItem;
  await writeAll(items);
  return updatedItem;
}

async function remove(id) {
  const items = await readAll();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) {
    return false;
  }
  items.splice(index, 1);
  await writeAll(items);
  return true;
}

module.exports = { findAll, findById, create, update, remove };
