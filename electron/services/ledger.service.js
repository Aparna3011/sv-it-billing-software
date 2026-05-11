const { getDb } = require('../db/database');

function customerLedger(customerId) {
  const db = getDb();
  const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(customerId);
  const invoices = db.prepare('SELECT * FROM invoices WHERE customer_id = ? AND is_deleted = 0 ORDER BY invoice_date, id').all(customerId);
  const payments = db.prepare('SELECT * FROM payments WHERE customer_id = ? ORDER BY payment_date, id').all(customerId);
  const entries = [
    ...invoices.map(row => ({ date: row.invoice_date, type: 'invoice', ref: row.invoice_no, debit: row.grand_total, credit: 0 })),
    ...payments.map(row => ({ date: row.payment_date, type: 'payment', ref: row.payment_no, debit: 0, credit: row.amount }))
  ].sort((a, b) => String(a.date).localeCompare(String(b.date)));
  let balance = Number(customer?.opening_balance || 0);
  return entries.map(entry => {
    balance += Number(entry.debit || 0) - Number(entry.credit || 0);
    return { ...entry, balance };
  });
}

module.exports = { customerLedger };
