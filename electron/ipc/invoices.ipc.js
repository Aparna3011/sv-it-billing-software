const { ok } = require('./helpers');
const invoices = require('../services/invoice.service');

module.exports = ipcMain => {
  ipcMain.handle('invoices:list', ok(() => invoices.listInvoices()));
  ipcMain.handle('invoices:get', ok(({ id }) => invoices.getInvoice(id)));
  ipcMain.handle('invoices:create', ok(payload => invoices.createInvoice(payload)));
  ipcMain.handle('invoices:cancel', ok(({ id, role }) => invoices.cancelInvoice(id, role)));
  ipcMain.handle('invoices:delete', ok(({ id }) => {
    const { getDb } = require('../db/database');
    return getDb().prepare('UPDATE invoices SET is_deleted = 1 WHERE id = ? AND paid_amount = 0').run(id);
  }));
};
