// Lightweight file-backed data layer.
//
// Why not MongoDB? This assignment says "technology stack of your choice".
// To keep setup to a single `npm install && npm start` with zero external
// services (no DB server to install/host), persistence is implemented as a
// small JSON document store with the exact same shape a MongoDB collection
// would have (id, plain objects, array collections). Swapping this module
// for Mongoose models later only touches this file — every route calls
// db.<collection>.find/insert/update/remove, mirroring typical Mongoose
// query methods on purpose. See README "Database notes" for details.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_FILE = path.join(__dirname, '..', 'data', 'db.json');

function defaultData() {
  return {
    users: [],
    videos: [],
    bookmarks: [],
    progress: [],
  };
}

function load() {
  if (!fs.existsSync(DATA_FILE)) {
    save(defaultData());
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf-8');
  try {
    return JSON.parse(raw);
  } catch (e) {
    return defaultData();
  }
}

function save(data) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// Very small synchronous "collection" API, intentionally similar to
// common Mongoose calls (find / findOne / create / updateOne / remove).
function collection(name) {
  return {
    all() {
      return load()[name];
    },
    find(predicate) {
      return load()[name].filter(predicate);
    },
    findOne(predicate) {
      return load()[name].find(predicate) || null;
    },
    findById(id) {
      return load()[name].find((item) => item.id === id) || null;
    },
    insert(doc) {
      const data = load();
      const record = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...doc };
      data[name].push(record);
      save(data);
      return record;
    },
    updateById(id, patch) {
      const data = load();
      const idx = data[name].findIndex((item) => item.id === id);
      if (idx === -1) return null;
      data[name][idx] = { ...data[name][idx], ...patch, updatedAt: new Date().toISOString() };
      save(data);
      return data[name][idx];
    },
    removeById(id) {
      const data = load();
      const before = data[name].length;
      data[name] = data[name].filter((item) => item.id !== id);
      save(data);
      return data[name].length < before;
    },
    upsert(predicate, doc) {
      const data = load();
      const idx = data[name].findIndex(predicate);
      if (idx === -1) {
        const record = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), ...doc };
        data[name].push(record);
        save(data);
        return record;
      }
      data[name][idx] = { ...data[name][idx], ...doc, updatedAt: new Date().toISOString() };
      save(data);
      return data[name][idx];
    },
  };
}

module.exports = {
  users: collection('users'),
  videos: collection('videos'),
  bookmarks: collection('bookmarks'),
  progress: collection('progress'),
  _load: load,
  _save: save,
};
