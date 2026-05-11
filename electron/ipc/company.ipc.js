const { getDb } = require('../db/database');
const { ok } = require('./helpers');
const activity = require('../services/activitylog.service');

module.exports = ipcMain => {
  ipcMain.handle('company:get', ok(() => getDb().prepare('SELECT * FROM company WHERE id = 1').get()));
  ipcMain.handle('company:update', ok(data => {
    const allowed = ['name', 'legal_name', 'state', 'gstin', 'email', 'phone', 'address', 'logo_path', 'bank_name', 'bank_account', 'ifsc', 'upi_id'];
    const keys = allowed.filter(key => data[key] !== undefined);
    getDb().prepare(`UPDATE company SET ${keys.map(key => `${key} = ?`).join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = 1`).run(...keys.map(key => data[key]));
    activity.log('settings:changed', { entityType: 'company', entityId: 1, message: 'Company profile updated' });
    return getDb().prepare('SELECT * FROM company WHERE id = 1').get();
  }));
};
