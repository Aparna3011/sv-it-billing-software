const { getDb } = require('../db/database');

function metrics() {
  const db = getDb();
  return {
    revenue: db.prepare("SELECT COALESCE(SUM(grand_total),0) total FROM invoices WHERE is_deleted = 0 AND status != 'cancelled'").get().total,
    monthlyRevenue: db.prepare("SELECT COALESCE(SUM(grand_total),0) total FROM invoices WHERE is_deleted = 0 AND status != 'cancelled' AND strftime('%Y-%m', invoice_date) = strftime('%Y-%m', 'now')").get().total,
    outstanding: db.prepare("SELECT COALESCE(SUM(balance_due),0) total FROM invoices WHERE is_deleted = 0 AND status NOT IN ('paid','cancelled')").get().total,
    unpaidInvoices: db.prepare("SELECT COUNT(*) total FROM invoices WHERE is_deleted = 0 AND balance_due > 0 AND status != 'cancelled'").get().total,
    customers: db.prepare('SELECT COUNT(*) total FROM customers WHERE is_deleted = 0').get().total,
    activeRecurringClients: db.prepare("SELECT COUNT(DISTINCT customer_id) total FROM recurring WHERE is_deleted = 0 AND status = 'active'").get().total,
    invoices: db.prepare('SELECT COUNT(*) total FROM invoices WHERE is_deleted = 0').get().total,
    revenueTrend: db.prepare(`
      SELECT strftime('%Y-%m', invoice_date) month, SUM(grand_total) revenue
      FROM invoices WHERE is_deleted = 0 AND status != 'cancelled'
      GROUP BY month ORDER BY month DESC LIMIT 12
    `).all().reverse(),
    recentInvoices: db.prepare(`
      SELECT i.id, i.invoice_no, i.invoice_date, i.grand_total, i.status, c.company_name
      FROM invoices i JOIN customers c ON c.id = i.customer_id
      WHERE i.is_deleted = 0 ORDER BY i.id DESC LIMIT 8
    `).all(),
    expiringServices: db.prepare(`
      SELECT r.id, r.title, r.next_invoice_date, r.billing_cycle, r.amount, c.company_name
      FROM recurring r JOIN customers c ON c.id = r.customer_id
      WHERE r.is_deleted = 0 AND r.status = 'active' AND r.next_invoice_date <= date('now', '+30 day')
      ORDER BY r.next_invoice_date LIMIT 8
    `).all()
  };
}

module.exports = { metrics };
