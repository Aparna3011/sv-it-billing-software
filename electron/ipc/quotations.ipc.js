const { getDb } = require('../db/database');
const { ok } = require('./helpers');
const quotations = require('../services/quotation.service');
const activity = require('../services/activitylog.service');

module.exports = ipcMain => {
  ipcMain.handle('quotations:list', ok(() => getDb().prepare(`
    SELECT q.*, c.company_name FROM quotations q JOIN customers c ON c.id = q.customer_id
    WHERE q.is_deleted = 0 ORDER BY q.id DESC
  `).all()));
  ipcMain.handle('quotations:get', ok(({ id }) => quotations.getQuotation(id)));
  ipcMain.handle('quotations:create', ok(payload => quotations.createQuotation(payload)));
  ipcMain.handle('quotations:update', ok(({ id, quotation_date, valid_until, status, notes }) => {
    getDb().prepare(`
      UPDATE quotations SET quotation_date = COALESCE(?, quotation_date), valid_until = ?, status = COALESCE(?, status), notes = COALESCE(?, notes)
      WHERE id = ? AND status != 'converted'
    `).run(quotation_date || null, valid_until || null, status || null, notes || null, id);
    return quotations.getQuotation(id);
  }));
  ipcMain.handle('quotations:approve', ok(({ id }) => {
    getDb().prepare("UPDATE quotations SET status = 'approved' WHERE id = ? AND status != 'converted'").run(id);
    activity.log('quotation:approved', { entityType: 'quotation', entityId: id });
    return quotations.getQuotation(id);
  }));
  ipcMain.handle('quotations:reject', ok(({ id }) => {
    getDb().prepare("UPDATE quotations SET status = 'rejected' WHERE id = ? AND status != 'converted'").run(id);
    activity.log('quotation:rejected', { entityType: 'quotation', entityId: id });
    return quotations.getQuotation(id);
  }));
  ipcMain.handle('quotations:convert', ok(({ id }) => quotations.convertToInvoice(id)));
  ipcMain.handle('quotations:delete', ok(({ id }) => getDb().prepare('UPDATE quotations SET is_deleted = 1 WHERE id = ?').run(id)));
};
