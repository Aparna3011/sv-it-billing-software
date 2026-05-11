export default function GSTSelect({ rates = [], value, onChange }) {
  return (
    <select value={value ?? 18} onChange={event => onChange(Number(event.target.value))} className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-teal-600">
      {rates.map(rate => <option key={rate.id} value={rate.rate}>{rate.label}</option>)}
    </select>
  );
}
