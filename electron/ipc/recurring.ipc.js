const { getDb } = require('../db/database');
const { ok, insert, update } = require('./helpers');
const recurring = require('../services/recurring.service');
const allowed = ['customer_id', 'service_id', 'title', 'billing_cycle', 'amount', 'gst_rate', 'next_invoice_date', 'status'];

module.exports = ipcMain => {
  ipcMain.handle('recurring:list', ok(() => getDb().prepare('SELECT r.*, c.company_name FROM recurring r JOIN customers c ON c.id = r.customer_id WHERE r.is_deleted = 0 ORDER BY r.next_invoice_date').all()));
  ipcMain.handle('recurring:create', ok(data => insert('recurring', data, allowed)));
  ipcMain.handle('recurring:update', ok(({ id, ...data }) => update('recurring', id, data, allowed)));
  ipcMain.handle('recurring:delete', ok(({ id }) => getDb().prepare('UPDATE recurring SET is_deleted = 1 WHERE id = ?').run(id)));
  ipcMain.handle('recurring:generateDue', ok(() => recurring.generateDueInvoices()));
};
