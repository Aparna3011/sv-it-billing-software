const { ok } = require('./helpers');
const invoices = require('../services/invoice.service');

module.exports = ipcMain => {
  ipcMain.handle('invoices:list', ok(() => invoices.listInvoices()));
  ipcMain.handle('invoices:get', ok(({ id }) => invoices.getInvoice(id)));
  ipcMain.handle('invoices:create', ok(payload => invoices.createInvoice(payload)));
  ipcMain.handle('invoices:cancel', ok(({ id, role }) => invoices.cancelInvoice(id, role)));
};
