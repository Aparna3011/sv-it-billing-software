const { getDb } = require('../db/database');
const { ok, insert, update } = require('./helpers');
const allowed = ['name', 'description', 'sac_code', 'billing_type', 'rate', 'gst_rate', 'category'];

module.exports = ipcMain => {
  ipcMain.handle('services:list', ok(() => getDb().prepare('SELECT * FROM services WHERE is_deleted = 0 ORDER BY name').all()));
  ipcMain.handle('services:get', ok(({ id }) => getDb().prepare('SELECT * FROM services WHERE id = ?').get(id)));
  ipcMain.handle('services:create', ok(data => insert('services', data, allowed)));
  ipcMain.handle('services:update', ok(({ id, ...data }) => update('services', id, data, allowed)));
  ipcMain.handle('services:delete', ok(({ id }) => getDb().prepare('UPDATE services SET is_deleted = 1 WHERE id = ?').run(id)));
};
