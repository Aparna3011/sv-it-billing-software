import { money } from '../../utils/format';

export default function AmountSummary({ subtotal = 0, taxTotal = 0, discount = 0, total = 0 }) {
  return (
    <div className="ml-auto w-80 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
      <div className="flex justify-between py-1"><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
      <div className="flex justify-between py-1"><span>Discount</span><strong>{money(discount)}</strong></div>
      <div className="flex justify-between py-1"><span>GST</span><strong>{money(taxTotal)}</strong></div>
      <div className="mt-2 flex justify-between border-t border-slate-200 pt-3 text-base"><span>Total</span><strong>{money(total)}</strong></div>
    </div>
  );
}
