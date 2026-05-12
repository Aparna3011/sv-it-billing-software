function calculateGst({ companyState, customerState, gstTreatment, subtotal, gstRate }) {
  if (gstTreatment === 'overseas' || Number(gstRate) === 0) {
    return { cgst: 0, sgst: 0, igst: 0, taxTotal: 0 };
  }
  const taxTotal = round(Number(subtotal || 0) * Number(gstRate || 0) / 100);
  if (String(companyState || '').toLowerCase() === String(customerState || '').toLowerCase()) {
    return { cgst: round(taxTotal / 2), sgst: round(taxTotal / 2), igst: 0, taxTotal };
  }
  return { cgst: 0, sgst: 0, igst: taxTotal, taxTotal };
}

function round(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function totalsForItems(items, company, customer, discount = 0) {
  const subtotal = round(items.reduce((sum, item) => sum + Number(item.qty || 1) * Number(item.rate || 0), 0));
  const discountAmount = round (subtotal * Number(discount || 0) / 100 ); 
  const taxable = Math.max(0, subtotal - discountAmount); 
  const enriched = items.map(item => {
    const base = round(Number(item.qty || 1) * Number(item.rate || 0));
    const tax = calculateGst({
      companyState: company.state,
      customerState: customer.state,
      gstTreatment: customer.gst_treatment,
      subtotal: base,
      gstRate: item.gst_rate
    });
    return { ...item, line_total: base, ...tax };
  });
  const cgst = round(enriched.reduce((sum, item) => sum + item.cgst, 0));
  const sgst = round(enriched.reduce((sum, item) => sum + item.sgst, 0));
  const igst = round(enriched.reduce((sum, item) => sum + item.igst, 0));
  const taxTotal = round(cgst + sgst + igst);
  return { items: enriched, subtotal, taxable, cgst, sgst, igst, taxTotal, grandTotal: round(taxable + taxTotal) };
}

module.exports = { calculateGst, totalsForItems, round };
