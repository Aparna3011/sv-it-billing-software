import { useMemo } from 'react';
import LineItemRow from './LineItemRow';
import AmountSummary from './AmountSummary';

const blank = { name: '', description: '', sac_code: '998314', qty: 1, billing_type: 'Service', rate: 0, gst_rate: 18 };

export default function LineItemTable({ items, onChange, services = [], discount = 0, gst = [] }) {
  const rows = items?.length ? items : [blank];
  const totals = useMemo(() => {
    const subtotal = rows.reduce((sum, item) => sum + Number(item.qty || 0) * Number(item.rate || 0), 0);
    const taxTotal = rows.reduce((sum, item) => sum + Number(item.qty || 0) * Number(item.rate || 0) * Number(item.gst_rate || 0) / 100, 0);
    return { subtotal, taxTotal, total: subtotal - Number(discount || 0) + taxTotal };
  }, [rows, discount]);
  const update = (index, item) => onChange(rows.map((row, rowIndex) => rowIndex === index ? item : row));
  return (
    <div>
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr><th className="p-2">Service</th><th className="p-2">SAC</th><th className="p-2">Qty</th><th className="p-2">Rate</th><th className="p-2">GST %</th><th className="p-2 text-right">Total</th><th /></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((item, index) => <LineItemRow key={index} item={item} services={services} gst={gst} onChange={value => update(index, value)} onRemove={() => rows.length > 1 && onChange(rows.filter((_, rowIndex) => rowIndex !== index))} />)}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex items-start justify-between gap-4">
        <button type="button" onClick={() => onChange([...rows, blank])} className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white">Add service</button>
        <AmountSummary {...totals} discount={discount} />
      </div>
    </div>
  );
}
