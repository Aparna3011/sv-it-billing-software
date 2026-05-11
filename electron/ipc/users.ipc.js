const bcrypt = require('bcrypt');
const { getDb } = require('../db/database');
const { ok } = require('./helpers');
const activity = require('../services/activitylog.service');

module.exports = ipcMain => {
  ipcMain.handle('users:list', ok(() => getDb().prepare('SELECT id, name, email, role, is_active, created_at FROM users ORDER BY name').all()));
  ipcMain.handle('users:create', ok(({ name, email, password, role }) => {
    const hash = bcrypt.hashSync(password || 'admin123', 10);
    const info = getDb().prepare('INSERT INTO users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)').run(name, email, hash, role || 'operator');
    activity.log('user:created', { entityType: 'user', entityId: info.lastInsertRowid, message: email });
    return getDb().prepare('SELECT id, name, email, role, is_active, created_at FROM users WHERE id = ?').get(info.lastInsertRowid);
  }));
};
