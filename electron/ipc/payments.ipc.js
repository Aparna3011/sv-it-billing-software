const { getDb } = require('../db/database');
const { ok } = require('./helpers');
const payments = require('../services/payment.service');

module.exports = ipcMain => {
  ipcMain.handle('payments:list', ok(() => getDb().prepare(`
    SELECT p.*, i.invoice_no, c.company_name FROM payments p
    JOIN invoices i ON i.id = p.invoice_id JOIN customers c ON c.id = p.customer_id
    ORDER BY p.id DESC
  `).all()));
  ipcMain.handle('payments:create', ok(payload => payments.recordPayment(payload)));
};
