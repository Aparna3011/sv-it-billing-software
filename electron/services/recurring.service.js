const { addMonths, addYears, formatISO } = require('date-fns');
const { getDb } = require('../db/database');
const { createInvoice } = require('./invoice.service');

function advance(date, cycle) {
  const base = new Date(date);
  if (cycle === 'quarterly') return addMonths(base, 3);
  if (cycle === 'yearly') return addYears(base, 1);
  return addMonths(base, 1);
}

function generateDueInvoices() {
  const db = getDb();
  const rows = db.prepare(`
    SELECT r.*, s.description, s.sac_code, s.billing_type FROM recurring r
    LEFT JOIN services s ON s.id = r.service_id
    WHERE r.status = 'active' AND r.is_deleted = 0 AND r.next_invoice_date <= date('now')
  `).all();
  return rows.map(row => {
    const invoice = createInvoice({
      customer_id: row.customer_id,
      is_recurring: true,
      recurring_id: row.id,
      items: [{ service_id: row.service_id, name: row.title, description: row.description, sac_code: row.sac_code, billing_type: row.billing_type, qty: 1, rate: row.amount, gst_rate: row.gst_rate }]
    });
    const nextDate = formatISO(advance(row.next_invoice_date, row.billing_cycle), { representation: 'date' });
    db.prepare('UPDATE recurring SET next_invoice_date = ? WHERE id = ?').run(nextDate, row.id);
    return invoice;
  });
}

module.exports = { generateDueInvoices };
