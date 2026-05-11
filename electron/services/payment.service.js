const { formatISO } = require('date-fns');
const { getDb } = require('../db/database');
const numbering = require('./numbering.service');
const activity = require('./activitylog.service');

function recordPayment(payload) {
  const db = getDb();
  return db.transaction(() => {
    const invoice = db.prepare('SELECT * FROM invoices WHERE id = ? AND is_deleted = 0').get(payload.invoice_id);
    if (!invoice) throw new Error('Invoice not found');
    const amount = Number(payload.amount || 0);
    if (amount <= 0) throw new Error('Payment amount must be greater than zero');
    if (amount > Number(invoice.balance_due || 0)) throw new Error('Payment amount cannot exceed invoice balance due');
    const paymentDate = payload.payment_date || formatISO(new Date(), { representation: 'date' });
    const paymentNo = payload.payment_no || numbering.nextPaymentNo(new Date(paymentDate));
    const info = db.prepare(`
      INSERT INTO payments (payment_no, invoice_id, customer_id, payment_date, amount, mode, reference_no, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(paymentNo, invoice.id, invoice.customer_id, paymentDate, amount, payload.mode || 'bank_transfer', payload.reference_no || '', payload.notes || '');
    const paidAmount = Number(invoice.paid_amount || 0) + amount;
    const balanceDue = Math.max(0, Number(invoice.grand_total || 0) - paidAmount);
    const status = balanceDue === 0 ? 'paid' : 'partially_paid';
    db.prepare('UPDATE invoices SET paid_amount = ?, balance_due = ?, status = ? WHERE id = ?').run(paidAmount, balanceDue, status, invoice.id);
    activity.log('payment:received', { entityType: 'payment', entityId: info.lastInsertRowid, message: paymentNo });
    return db.prepare('SELECT * FROM payments WHERE id = ?').get(info.lastInsertRowid);
  })();
}

module.exports = { recordPayment };
