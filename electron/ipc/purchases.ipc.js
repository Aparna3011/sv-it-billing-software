const { getDb } = require('../db/database');
const { ok, insert, update } = require('./helpers');
const allowed = ['bill_date', 'vendor', 'bill_no', 'service_name', 'amount', 'gst_amount', 'notes'];

module.exports = ipcMain => {
  ipcMain.handle('purchases:list', ok(() => getDb().prepare('SELECT * FROM purchases ORDER BY bill_date DESC, id DESC').all()));
  ipcMain.handle('purchases:create', ok(data => insert('purchases', data, allowed)));
  ipcMain.handle('purchases:update', ok(({ id, ...data }) => update('purchases', id, data, allowed)));
};
