const { getDb } = require('../db/database');
const { ok, insert, update } = require('./helpers');
const allowed = ['bill_date', 'vendor', 'bill_no', 'service_name', 'amount', 'gst_rate', 'gst_amount', 'notes'];

function normalize(data) {
  const clean = { ...data };
  clean.amount = Number(clean.amount || 0);
  clean.gst_rate = Number(clean.gst_rate || 0);
  clean.gst_amount = round(clean.amount * clean.gst_rate / 100);
  if (!clean.bill_date) throw new Error('Bill date is required');
  if (!clean.vendor) throw new Error('Vendor is required');
  if (!clean.service_name) throw new Error('Service name is required');
  if (clean.amount <= 0) throw new Error('Amount must be greater than zero');
  return clean;
}

function round(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

module.exports = ipcMain => {
  ipcMain.handle('purchases:list', ok(() => getDb().prepare('SELECT * FROM purchases ORDER BY bill_date DESC, id DESC').all()));
  ipcMain.handle('purchases:create', ok(data => insert('purchases', normalize(data), allowed)));
  ipcMain.handle('purchases:update', ok(({ id, ...data }) => update('purchases', id, normalize(data), allowed)));
  ipcMain.handle('purchases:delete', ok(({ id }) => getDb().prepare('DELETE FROM purchases WHERE id = ?').run(id)));
};
