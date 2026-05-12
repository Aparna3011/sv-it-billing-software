const { getDb } = require('../db/database');
const { ok, insert, update } = require('./helpers');
const recurring = require('../services/recurring.service');
const allowed = ['customer_id', 'service_id', 'title', 'billing_cycle', 'amount', 'gst_rate', 'next_invoice_date', 'status'];
const cycles = ['monthly', 'quarterly', 'yearly'];
const statuses = ['active', 'paused'];

function normalize(data) {
  const clean = { ...data };
  clean.customer_id = Number(clean.customer_id);
  clean.service_id = clean.service_id ? Number(clean.service_id) : null;
  clean.amount = Number(clean.amount || 0);
  clean.gst_rate = Number(clean.gst_rate || 18);
  clean.billing_cycle = clean.billing_cycle || 'monthly';
  clean.status = clean.status || 'active';
  if (!clean.customer_id) throw new Error('Please select a customer');
  if (!clean.title) throw new Error('Title is required');
  if (!cycles.includes(clean.billing_cycle)) throw new Error('Billing cycle must be Monthly, Quarterly, or Yearly');
  if (!statuses.includes(clean.status)) throw new Error('Status must be Active or Paused');
  if (!clean.next_invoice_date) throw new Error('Next invoice date is required');
  if (clean.amount <= 0) throw new Error('Amount must be greater than zero');
  return clean;
}

module.exports = ipcMain => {
  ipcMain.handle('recurring:list', ok(() => getDb().prepare('SELECT r.*, c.company_name FROM recurring r JOIN customers c ON c.id = r.customer_id WHERE r.is_deleted = 0 ORDER BY r.next_invoice_date').all()));
  ipcMain.handle('recurring:create', ok(data => insert('recurring', normalize(data), allowed)));
  ipcMain.handle('recurring:update', ok(({ id, ...data }) => update('recurring', id, normalize(data), allowed)));
  ipcMain.handle('recurring:delete', ok(({ id }) => getDb().prepare('UPDATE recurring SET is_deleted = 1 WHERE id = ?').run(id)));
  ipcMain.handle('recurring:generateDue', ok(() => recurring.generateDueInvoices()));
};
