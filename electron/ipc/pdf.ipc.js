const fs = require('fs');
const path = require('path');
const { BrowserWindow } = require('electron');
const { getExportsDir } = require('../utils/appPaths');
const { getDb } = require('../db/database');
const { ok } = require('./helpers');
const { amountToWords } = require('../utils/amountToWords');

module.exports = (ipcMain, _getWindow, shell) => {
  ipcMain.handle('pdf:invoice', ok(async ({ id }) => {
    const invoice = getInvoice(id);
    if (!invoice) throw new Error('Invoice not found');
    const file = await exportPdf(`invoice_${invoice.invoice_no}.pdf`, documentHtml('TAX INVOICE', invoice));
    shell.openPath(file);
    return file;
  }));

  ipcMain.handle('pdf:quotation', ok(async ({ id }) => {
    const quotation = getQuotation(id);
    if (!quotation) throw new Error('Quotation not found');
    const file = await exportPdf(`quotation_${quotation.quotation_no}.pdf`, documentHtml('QUOTATION', quotation));
    shell.openPath(file);
    return file;
  }));

  ipcMain.handle('pdf:paymentReceipt', ok(async ({ id }) => {
    const receipt = getDb().prepare(`
      SELECT p.*, i.invoice_no, c.company_name, c.email, c.phone
      FROM payments p JOIN invoices i ON i.id = p.invoice_id JOIN customers c ON c.id = p.customer_id
      WHERE p.id = ?
    `).get(id);
    if (!receipt) throw new Error('Payment not found');
    const company = getDb().prepare('SELECT * FROM company WHERE id = 1').get();
    const file = await exportPdf(`receipt_${receipt.payment_no}.pdf`, receiptHtml(company, receipt));
    shell.openPath(file);
    return file;
  }));
};

async function exportPdf(filename, html) {
  const safeName = filename.replace(/[<>:"/\\|?*]+/g, '_');
  const file = path.join(getExportsDir(), safeName);
  const win = new BrowserWindow({ show: false, width: 900, height: 1200, webPreferences: { sandbox: true } });
  try {
    await win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
    const buffer = await win.webContents.printToPDF({
      pageSize: 'A4',
      printBackground: true,
      margins: { top: 0.35, bottom: 0.35, left: 0.35, right: 0.35 }
    });
    fs.writeFileSync(file, buffer);
    return file;
  } finally {
    win.close();
  }
}

function getInvoice(id) {
  const db = getDb();
  const document = db.prepare(`
    SELECT i.*, c.company_name, c.contact_person, c.email, c.phone, c.gstin, c.state, c.address,
      co.name company_name_self, co.legal_name, co.gstin company_gstin, co.email company_email, co.phone company_phone,
      co.address company_address, co.state company_state, co.bank_name, co.bank_account, co.ifsc, co.upi_id
    FROM invoices i
    JOIN customers c ON c.id = i.customer_id
    JOIN company co ON co.id = 1
    WHERE i.id = ?
  `).get(id);
  if (!document) return null;
  document.document_no = document.invoice_no;
  document.document_date = document.invoice_date;
  document.items = db.prepare('SELECT * FROM invoice_items WHERE invoice_id = ?').all(id);
  return document;
}

function getQuotation(id) {
  const db = getDb();
  const document = db.prepare(`
    SELECT q.*, c.company_name, c.contact_person, c.email, c.phone, c.gstin, c.state, c.address,
      co.name company_name_self, co.legal_name, co.gstin company_gstin, co.email company_email, co.phone company_phone,
      co.address company_address, co.state company_state, co.bank_name, co.bank_account, co.ifsc, co.upi_id
    FROM quotations q
    JOIN customers c ON c.id = q.customer_id
    JOIN company co ON co.id = 1
    WHERE q.id = ?
  `).get(id);
  if (!document) return null;
  document.document_no = document.quotation_no;
  document.document_date = document.quotation_date;
  document.items = db.prepare('SELECT * FROM quotation_items WHERE quotation_id = ?').all(id);
  return document;
}

function documentHtml(title, doc) {
  const gstRows = doc.igst_total !== undefined
    ? `<tr><td>CGST</td><td>${money(doc.cgst_total)}</td></tr><tr><td>SGST</td><td>${money(doc.sgst_total)}</td></tr><tr><td>IGST</td><td>${money(doc.igst_total)}</td></tr>`
    : `<tr><td>GST</td><td>${money(doc.tax_total)}</td></tr>`;
  return baseHtml(`
    <header class="top">
      <div><h1>${title}</h1><p>${escapeHtml(doc.document_no)}</p></div>
      <div class="company"><h2>${escapeHtml(doc.company_name_self || 'SV IT Hub')}</h2><p>${escapeHtml(doc.company_address || '')}</p><p>GSTIN: ${escapeHtml(doc.company_gstin || '-')}</p><p>${escapeHtml(doc.company_email || '')} ${escapeHtml(doc.company_phone || '')}</p></div>
    </header>
    <section class="grid">
      <div><h3>Bill To</h3><p><strong>${escapeHtml(doc.company_name || '')}</strong></p><p>${escapeHtml(doc.contact_person || '')}</p><p>${escapeHtml(doc.address || '')}</p><p>GSTIN: ${escapeHtml(doc.gstin || '-')}</p></div>
      <div><h3>Document</h3><p>Date: ${date(doc.document_date)}</p><p>Due/Valid: ${date(doc.due_date || doc.valid_until)}</p><p>State: ${escapeHtml(doc.state || '')}</p></div>
    </section>
    <table><thead><tr><th>#</th><th>Software Service</th><th>SAC</th><th>Qty</th><th>Rate</th><th>GST</th><th class="right">Amount</th></tr></thead><tbody>
      ${doc.items.map((item, index) => `<tr><td>${index + 1}</td><td><strong>${escapeHtml(item.name)}</strong><br><span>${escapeHtml(item.description || '')}</span></td><td>${escapeHtml(item.sac_code || '')}</td><td>${number(item.qty)}</td><td>${money(item.rate)}</td><td>${number(item.gst_rate)}%</td><td class="right">${money(item.line_total)}</td></tr>`).join('')}
    </tbody></table>
    <section class="summary">
      <div><h3>Amount in words</h3><p>${escapeHtml(amountToWords(doc.grand_total))}</p><h3>Bank Details</h3><p>${escapeHtml(doc.bank_name || '')}</p><p>A/C: ${escapeHtml(doc.bank_account || '')}</p><p>IFSC: ${escapeHtml(doc.ifsc || '')}</p><p>UPI: ${escapeHtml(doc.upi_id || '')}</p></div>
      <table class="totals"><tr><td>Subtotal</td><td>${money(doc.subtotal)}</td></tr><tr><td>Discount</td><td>${money(doc.discount)}</td></tr>${gstRows}<tr class="grand"><td>Total</td><td>${money(doc.grand_total)}</td></tr></table>
    </section>
    <footer><p>Terms: Payment is due as per document date. This document covers software, digital, cloud, hosting, consulting, and support services only.</p><strong>Authorised Signatory</strong></footer>
  `);
}

function receiptHtml(company, receipt) {
  return baseHtml(`
    <header class="top"><div><h1>PAYMENT RECEIPT</h1><p>${escapeHtml(receipt.payment_no)}</p></div><div class="company"><h2>${escapeHtml(company.name)}</h2><p>${escapeHtml(company.address || '')}</p></div></header>
    <section class="grid"><div><h3>Received From</h3><p><strong>${escapeHtml(receipt.company_name)}</strong></p><p>${escapeHtml(receipt.email || '')}</p></div><div><h3>Payment</h3><p>Date: ${date(receipt.payment_date)}</p><p>Invoice: ${escapeHtml(receipt.invoice_no)}</p><p>Mode: ${escapeHtml(receipt.mode)}</p><p>Reference: ${escapeHtml(receipt.reference_no || '-')}</p></div></section>
    <section class="receipt-total"><span>Amount Received</span><strong>${money(receipt.amount)}</strong></section>
    <footer><p>${escapeHtml(amountToWords(receipt.amount))}</p><strong>Authorised Signatory</strong></footer>
  `);
}

function baseHtml(body) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    body{font-family:Arial,sans-serif;color:#111827;margin:0;padding:28px;font-size:12px}
    h1{font-size:26px;margin:0 0 6px;color:#0f766e} h2{margin:0 0 6px;font-size:17px} h3{margin:0 0 8px;font-size:12px;text-transform:uppercase;color:#64748b}
    .top{display:flex;justify-content:space-between;border-bottom:2px solid #0f766e;padding-bottom:18px;margin-bottom:20px}.company{text-align:right;max-width:360px}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:18px;margin-bottom:18px}.grid>div{border:1px solid #dbe3ec;border-radius:8px;padding:14px}
    table{width:100%;border-collapse:collapse;margin:10px 0 18px} th{background:#f1f5f9;text-align:left;color:#334155} th,td{border:1px solid #dbe3ec;padding:9px;vertical-align:top}.right{text-align:right} span{color:#64748b}
    .summary{display:grid;grid-template-columns:1fr 320px;gap:20px}.totals td:last-child{text-align:right}.grand td{font-size:15px;font-weight:700;background:#f0fdfa}
    .receipt-total{margin:30px 0;padding:20px;border:2px solid #0f766e;border-radius:10px;display:flex;justify-content:space-between;font-size:22px}
    footer{margin-top:28px;display:flex;justify-content:space-between;gap:40px;border-top:1px solid #dbe3ec;padding-top:18px}
  </style></head><body>${body}</body></html>`;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function money(value) {
  return Number(value || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 });
}

function number(value) {
  return Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

function date(value) {
  if (!value) return '-';
  const d = new Date(value);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}
