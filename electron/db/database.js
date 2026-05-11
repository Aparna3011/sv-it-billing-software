const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
const { getDbPath, ensureAppDirs } = require('../utils/appPaths');

let db;

function getDb() {
  if (!db) initDatabase();
  return db;
}

function initDatabase() {
  ensureAppDirs();
  const firstRun = !fs.existsSync(getDbPath());
  db = new Database(getDbPath());
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('synchronous = NORMAL');
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  db.exec(schema);
  ensureColumn(db, 'expenses', 'gst_rate', 'REAL NOT NULL DEFAULT 0');
  ensureColumn(db, 'purchases', 'gst_rate', 'REAL NOT NULL DEFAULT 0');
  db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project_no TEXT NOT NULL UNIQUE,
      customer_id INTEGER NOT NULL REFERENCES customers(id),
      quotation_id INTEGER REFERENCES quotations(id),
      invoice_id INTEGER REFERENCES invoices(id),
      title TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'not_started' CHECK(status IN ('not_started','in_progress','on_hold','completed','cancelled')),
      start_date TEXT,
      deadline TEXT,
      assigned_to TEXT,
      completion_percent INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      is_deleted INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  if (firstRun) seedDefaultData(db);
  return db;
}

function closeDb() {
  if (db) db.close();
  db = null;
}

function seedDefaultData(connection) {
  const passwordHash = bcrypt.hashSync('admin123', 10);
  const tx = connection.transaction(() => {
    connection.prepare(`
      INSERT OR IGNORE INTO users (id, name, email, password_hash, role, is_active)
      VALUES (1, 'Super Admin', 'admin@svithub.local', ?, 'super_admin', 1)
    `).run(passwordHash);
    connection.prepare(`
      INSERT OR IGNORE INTO company (id, name, legal_name, state, gstin, email, phone, address, bank_name, bank_account, ifsc, upi_id)
      VALUES (1, 'SV IT Hub', 'SV IT Hub', 'Gujarat', '', 'billing@svithub.local', '', '', '', '', '', '')
    `).run();
    [0, 5, 12, 18, 28].forEach(rate => {
      connection.prepare('INSERT OR IGNORE INTO gst_rates (rate, label, is_active) VALUES (?, ?, 1)').run(rate, `${rate}% GST`);
    });
    [
      ['invoice_prefix', 'INV'],
      ['quotation_prefix', 'QUO'],
      ['payment_prefix', 'PAY'],
      ['currency', 'INR'],
      ['date_format', 'dd/MM/yyyy']
    ].forEach(([key, value]) => connection.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)').run(key, value));
  });
  tx();
}

function ensureColumn(connection, table, column, definition) {
  const columns = connection.prepare(`PRAGMA table_info(${table})`).all().map(row => row.name);
  if (!columns.includes(column)) {
    connection.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

module.exports = { getDb, initDatabase, closeDb };
