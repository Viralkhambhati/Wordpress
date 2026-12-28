const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'database.json');

class Database {
  constructor() {
    this.tables = {};
    this.ensureDir();
    this.load();
  }
  ensureDir() {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }
  load() {
    if (fs.existsSync(DATA_FILE)) {
      try { this.tables = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch (e) { this.tables = {}; }
    }
    Object.keys(this.tables).forEach((t) => { if (!Array.isArray(this.tables[t])) this.tables[t] = []; });
  }
  save() { fs.writeFileSync(DATA_FILE, JSON.stringify(this.tables, null, 2)); }
  table(name) {
    if (!this.tables[name]) this.tables[name] = [];
    return new Table(this, name, this.tables[name]);
  }
}

class Table {
  constructor(db, name, arr) { this.db = db; this.name = name; this.arr = arr; }
  _nextId() { return this.arr.length ? Math.max(...this.arr.map((r) => Number(r.id) || 0)) + 1 : 1; }
  create(data) {
    const id = data.id !== undefined ? data.id : this._nextId();
    const record = { id, ...data, createdAt: new Date().toISOString() };
    this.arr.push(record);
    this.db.save();
    return record;
  }
  findAll() { return [...this.arr]; }
  findById(id) { return this.arr.find((r) => r.id == id) || null; }
  findOne(cond) { return this.arr.find((r) => Object.entries(cond).every(([k, v]) => r[k] === v)) || null; }
  find(cond) { return this.arr.filter((r) => Object.entries(cond).every(([k, v]) => r[k] === v)); }
  update(id, data) {
    const idx = this.arr.findIndex((r) => r.id == id);
    if (idx === -1) return null;
    this.arr[idx] = { ...this.arr[idx], ...data, updatedAt: new Date().toISOString() };
    this.db.save();
    return this.arr[idx];
  }
  delete(id) {
    const idx = this.arr.findIndex((r) => r.id == id);
    if (idx === -1) return false;
    this.arr.splice(idx, 1);
    this.db.save();
    return true;
  }
}

module.exports = new Database();
