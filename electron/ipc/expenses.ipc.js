const { getDb } = require('../db/database');
const { ok, insert, update } = require('./helpers');
const allowed = ['expense_date', 'vendor', 'category', 'amount', 'gst_amount', 'notes'];

module.exports = ipcMain => {
  ipcMain.handle('expenses:list', ok(() => getDb().prepare('SELECT * FROM expenses ORDER BY expense_date DESC, id DESC').all()));
  ipcMain.handle('expenses:create', ok(data => insert('expenses', data, allowed)));
  ipcMain.handle('expenses:update', ok(({ id, ...data }) => update('expenses', id, data, allowed)));
};
