const { getDb } = require('../db/database');
const { ok, insert, update } = require('./helpers');
const allowed = ['expense_date', 'vendor', 'category', 'amount', 'gst_rate', 'gst_amount', 'notes'];

function normalize(data) {
  const clean = { ...data };
  clean.amount = Number(clean.amount || 0);
  clean.gst_rate = Number(clean.gst_rate || 0);
  clean.gst_amount = round(clean.amount * clean.gst_rate / 100);
  if (!clean.expense_date) throw new Error('Expense date is required');
  if (!clean.vendor) throw new Error('Vendor is required');
  if (!clean.category) throw new Error('Category is required');
  if (clean.amount <= 0) throw new Error('Amount must be greater than zero');
  return clean;
}

function round(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

module.exports = ipcMain => {
  ipcMain.handle('expenses:list', ok(() => getDb().prepare('SELECT * FROM expenses ORDER BY expense_date DESC, id DESC').all()));
  ipcMain.handle('expenses:create', ok(data => insert('expenses', normalize(data), allowed)));
  ipcMain.handle('expenses:update', ok(({ id, ...data }) => update('expenses', id, normalize(data), allowed)));
  ipcMain.handle('expenses:delete', ok(({ id }) => getDb().prepare('DELETE FROM expenses WHERE id = ?').run(id)));
};
