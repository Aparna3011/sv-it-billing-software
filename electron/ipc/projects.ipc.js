const { getDb } = require('../db/database');
const { ok, insert, update } = require('./helpers');
const numbering = require('../services/numbering.service');

const allowed = ['project_no', 'customer_id', 'quotation_id', 'invoice_id', 'title', 'status', 'start_date', 'deadline', 'assigned_to', 'completion_percent', 'notes'];
const statuses = ['not_started', 'in_progress', 'on_hold', 'completed', 'cancelled'];

function normalize(data) {
  const clean = { ...data };
  clean.customer_id = Number(clean.customer_id);
  clean.quotation_id = clean.quotation_id ? Number(clean.quotation_id) : null;
  clean.invoice_id = clean.invoice_id ? Number(clean.invoice_id) : null;
  clean.completion_percent = Math.max(0, Math.min(100, Number(clean.completion_percent || 0)));
  clean.status = clean.status || 'not_started';
  clean.project_no = clean.project_no || numbering.nextProjectNo(new Date(clean.start_date || new Date()));
  if (!clean.customer_id) throw new Error('Please select a client');
  if (!clean.title) throw new Error('Project title is required');
  if (!statuses.includes(clean.status)) throw new Error('Invalid project status');
  return clean;
}

module.exports = ipcMain => {
  ipcMain.handle('projects:list', ok(() => getDb().prepare(`
    SELECT p.*, c.company_name, q.quotation_no, i.invoice_no
    FROM projects p
    JOIN customers c ON c.id = p.customer_id
    LEFT JOIN quotations q ON q.id = p.quotation_id
    LEFT JOIN invoices i ON i.id = p.invoice_id
    WHERE p.is_deleted = 0
    ORDER BY p.id DESC
  `).all()));
  ipcMain.handle('projects:create', ok(data => insert('projects', normalize(data), allowed)));
  ipcMain.handle('projects:update', ok(({ id, ...data }) => update('projects', id, normalize(data), allowed)));
  ipcMain.handle('projects:delete', ok(({ id }) => getDb().prepare('UPDATE projects SET is_deleted = 1 WHERE id = ?').run(id)));
};
