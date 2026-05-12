const { formatISO } = require('date-fns');
const { getDb } = require('../db/database');
const numbering = require('./numbering.service');
const { totalsForItems } = require('./gst.service');
const invoices = require('./invoice.service');
const activity = require('./activitylog.service');

function createQuotation(payload) {
  const db = getDb();
  return db.transaction(() => {
    const customer = db.prepare('SELECT * FROM customers WHERE id = ? AND is_deleted = 0').get(payload.customer_id);
    if (!customer) throw new Error('Customer not found');
    const company = db.prepare('SELECT * FROM company WHERE id = 1').get();
    const quotationDate = payload.quotation_date || formatISO(new Date(), { representation: 'date' });
    const totals = totalsForItems(payload.items || [], company, customer, payload.discount || 0);
    const quotationNo = payload.quotation_no || numbering.nextQuotationNo(new Date(quotationDate));
    const info = db.prepare(`
      INSERT INTO quotations (quotation_no, customer_id, quotation_date, valid_until, status, subtotal, discount, tax_total, grand_total, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(quotationNo, payload.customer_id, quotationDate, payload.valid_until || null, payload.status || 'draft', totals.subtotal, payload.discount || 0, totals.taxTotal, totals.grandTotal, payload.notes || '');
    totals.items.forEach(item => db.prepare(`
      INSERT INTO quotation_items (quotation_id, service_id, name, description, sac_code, qty, billing_type, rate, gst_rate, line_total)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(info.lastInsertRowid, item.service_id || null, item.name, item.description || '', item.sac_code || '998314', item.qty || 1, item.billing_type || 'Service', item.rate || 0, item.gst_rate || 18, item.line_total));
    activity.log('quotation:created', { entityType: 'quotation', entityId: info.lastInsertRowid, message: quotationNo });
    return getQuotation(info.lastInsertRowid);
  })();
}

function getQuotation(id) {
  const db = getDb();
  const quotation = db.prepare('SELECT q.*, c.company_name FROM quotations q JOIN customers c ON c.id = q.customer_id WHERE q.id = ?').get(id);
  if (!quotation) return null;
  quotation.items = db.prepare('SELECT * FROM quotation_items WHERE quotation_id = ?').all(id);
  return quotation;
}

function convertToInvoice(id) {
  const db = getDb();
  return db.transaction(() => {
    const quotation = getQuotation(id);
    if (!quotation) throw new Error('Quotation not found');
    if (quotation.status !== 'approved') throw new Error('Only approved quotations can be converted');
    if (quotation.converted_invoice_id) throw new Error('Quotation is already converted');
    const invoice = invoices.createInvoice({
      customer_id: quotation.customer_id,
      quotation_id: quotation.id,
      discount: quotation.discount,
      notes: quotation.notes,
      items: quotation.items
    });
    db.prepare("UPDATE quotations SET status = 'converted', converted_invoice_id = ? WHERE id = ?").run(invoice.id, id);
    activity.log('quotation:converted', { entityType: 'quotation', entityId: id, message: quotation.quotation_no });
    return invoice;
  })();
}

module.exports = { createQuotation, getQuotation, convertToInvoice };
