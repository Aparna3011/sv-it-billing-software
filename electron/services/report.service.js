const { getDb } = require('../db/database');

function gstReport() {
  return getDb().prepare(`
    SELECT invoice_no, invoice_date, company_name, taxable_value, cgst_total, sgst_total, igst_total, tax_total, grand_total
    FROM (
      SELECT i.*, c.company_name, (i.subtotal - i.discount) taxable_value
      FROM invoices i JOIN customers c ON c.id = i.customer_id
      WHERE i.is_deleted = 0 AND i.status != 'cancelled'
    ) ORDER BY invoice_date DESC
  `).all();
}

function outstandingReport() {
  return getDb().prepare(`
    SELECT i.invoice_no, i.invoice_date, i.due_date, c.company_name, i.grand_total, i.paid_amount, i.balance_due, i.status
    FROM invoices i JOIN customers c ON c.id = i.customer_id
    WHERE i.is_deleted = 0 AND i.balance_due > 0 ORDER BY i.due_date
  `).all();
}

function revenueReport() {
  return getDb().prepare(`
    SELECT strftime('%Y-%m', invoice_date) month, COUNT(*) invoices, SUM(grand_total) revenue, SUM(tax_total) gst
    FROM invoices WHERE is_deleted = 0 AND status != 'cancelled'
    GROUP BY month ORDER BY month DESC
  `).all();
}

function serviceIncomeReport() {
  return getDb().prepare(`
    SELECT ii.name service_name, COUNT(*) lines, SUM(ii.line_total) income, SUM(ii.cgst + ii.sgst + ii.igst) gst
    FROM invoice_items ii
    JOIN invoices i ON i.id = ii.invoice_id
    WHERE i.is_deleted = 0 AND i.status != 'cancelled'
    GROUP BY ii.name ORDER BY income DESC
  `).all();
}

module.exports = { gstReport, outstandingReport, revenueReport, serviceIncomeReport };
