const { getDb } = require('../db/database');
const { ok } = require('./helpers');

module.exports = ipcMain => {
  ipcMain.handle('gst:list', ok(() => getDb().prepare('SELECT * FROM gst_rates ORDER BY rate').all()));
  ipcMain.handle('gst:create', ok(({ rate, label }) => getDb().prepare('INSERT INTO gst_rates (rate, label, is_active) VALUES (?, ?, 1)').run(rate, label || `${rate}% GST`)));
  ipcMain.handle('gst:update', ok(({ id, rate, label, is_active }) => getDb().prepare('UPDATE gst_rates SET rate = ?, label = ?, is_active = ? WHERE id = ?').run(rate, label, is_active ? 1 : 0, id)));
};
