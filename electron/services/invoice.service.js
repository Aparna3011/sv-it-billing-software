const { addDays, formatISO } = require('date-fns');
const { getDb } = require('../db/database');
const numbering = require('./numbering.service');
const { totalsForItems } = require('./gst.service');
const activity = require('./activitylog.service');

function createInvoice(payload) {
  const db = getDb();
  return db.transaction(() => {
    const customer = db.prepare('SELECT * FROM customers WHERE id = ? AND is_deleted = 0').get(payload.customer_id);
    if (!customer) throw new Error('Customer not found');
    const company = db.prepare('SELECT * FROM company WHERE id = 1').get();
    const invoiceDate = payload.invoice_date || formatISO(new Date(), { representation: 'date' });
    const dueDate = payload.due_date || formatISO(addDays(new Date(invoiceDate), Number(customer.payment_terms || 15)), { representation: 'date' });
    const totals = totalsForItems(payload.items || [], company, customer, payload.discount || 0);
    const invoiceNo = payload.invoice_no || numbering.nextInvoiceNo(new Date(invoiceDate));
    const info = db.prepare(`
      INSERT INTO invoices (
        invoice_no, customer_id, quotation_id, invoice_date, due_date, status, subtotal, discount,
        cgst_total, sgst_total, igst_total, tax_total, grand_total, balance_due, is_recurring, recurring_id, notes
      ) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      invoiceNo, payload.customer_id, payload.quotation_id || null, invoiceDate, dueDate, totals.subtotal, payload.discount || 0,
      totals.cgst, totals.sgst, totals.igst, totals.taxTotal, totals.grandTotal, totals.grandTotal,
      payload.is_recurring ? 1 : 0, payload.recurring_id || null, payload.notes || ''
    );
    totals.items.forEach(item => db.prepare(`
      INSERT INTO invoice_items (invoice_id, service_id, name, description, sac_code, qty, billing_type, rate, gst_rate, cgst, sgst, igst, line_total)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(info.lastInsertRowid, item.service_id || null, item.name, item.description || '', item.sac_code || '998314', item.qty || 1, item.unibilling_typet || 'Service', item.rate || 0, item.gst_rate || 18, item.cgst, item.sgst, item.igst, item.line_total));
    activity.log('invoice:created', { entityType: 'invoice', entityId: info.lastInsertRowid, message: invoiceNo });
    return getInvoice(info.lastInsertRowid);
  })();
}

function getInvoice(id) {
  const db = getDb();
  const invoice = db.prepare(`
    SELECT i.*, c.company_name, c.contact_person, c.email, c.phone, c.gstin, c.state, c.address
    FROM invoices i JOIN customers c ON c.id = i.customer_id
    WHERE i.id = ?
  `).get(id);
  if (!invoice) return null;
  invoice.items = db.prepare('SELECT * FROM invoice_items WHERE invoice_id = ?').all(id);
  invoice.payments = db.prepare('SELECT * FROM payments WHERE invoice_id = ? ORDER BY payment_date DESC').all(id);
  return invoice;
}

function listInvoices() {
  return getDb().prepare(`
    SELECT i.*, c.company_name,
      CASE WHEN i.status IN ('pending','sent') AND i.due_date < date('now') THEN 'overdue' ELSE i.status END AS display_status
    FROM invoices i JOIN customers c ON c.id = i.customer_id
    WHERE i.is_deleted = 0
    ORDER BY i.id DESC
  `).all();
}

function cancelInvoice(id, role = 'operator') {
  if (role !== 'super_admin') throw new Error('Only super admin can cancel invoices');
  const db = getDb();
  return db.transaction(() => {
    const invoice = db.prepare('SELECT * FROM invoices WHERE id = ?').get(id);
    if (!invoice) throw new Error('Invoice not found');
    if (invoice.paid_amount > 0) throw new Error('Invoice with payments cannot be cancelled');
    db.prepare("UPDATE invoices SET status = 'cancelled' WHERE id = ?").run(id);
    activity.log('invoice:cancelled', { entityType: 'invoice', entityId: id, message: invoice.invoice_no });
    return getInvoice(id);
  })();
}

module.exports = { createInvoice, getInvoice, listInvoices, cancelInvoice };
