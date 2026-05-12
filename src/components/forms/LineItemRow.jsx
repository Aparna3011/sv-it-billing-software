import { Trash2 } from 'lucide-react';

export default function LineItemRow({ item, onChange, onRemove, services, gst = [] }) {
  const applyService = serviceId => {
    const service = services.find(row => String(row.id) === String(serviceId));
    if (service) onChange({ ...item, service_id: service.id, name: service.name, description: service.description, sac_code: service.sac_code, billing_type: service.billing_type, rate: service.rate, gst_rate: service.gst_rate });
  };
  const base = Number(item.qty || 0) * Number(item.rate || 0);
  const tax = base * Number(item.gst_rate || 0) / 100;
  return (
    <tr>
      <td className="p-2">
        <select value={item.service_id || ''} onChange={event => applyService(event.target.value)} className="w-full rounded border px-2 py-1">
          <option value="">Custom service</option>
          {services.map(service => <option key={service.id} value={service.id}>{service.name}</option>)}
        </select>
        <input value={item.name || ''} onChange={event => onChange({ ...item, name: event.target.value })} className="mt-1 w-full rounded border px-2 py-1" placeholder="Service name" />
      </td>
      <td className="p-2"><input value={item.sac_code || '998314'} onChange={event => onChange({ ...item, sac_code: event.target.value })} placeholder="998314" className="w-24 rounded border px-2 py-1" /></td>
      <td className="p-2"><input type="number" value={item.qty || 1} onChange={event => onChange({ ...item, qty: Number(event.target.value) })} placeholder="1" className="w-20 rounded border px-2 py-1" /></td>
      <td className="p-2"><input type="number" value={item.rate || 0} onChange={event => onChange({ ...item, rate: Number(event.target.value) })} placeholder="0.00" className="w-28 rounded border px-2 py-1" /></td>
<td className="p-2">
  <select
    value={item.gst_rate || 18}
    onChange={event =>
      onChange({
        ...item,
        gst_rate: Number(event.target.value)
      })
    }
    className="w-20 rounded border px-2 py-1"
  >
    {gst?.map(rate => (
      <option
        key={rate.id}
        value={rate.rate}
      >
        {rate.label}
      </option>
    ))}
  </select>
</td>
      <td className="p-2 text-right font-medium">{(base + tax).toFixed(2)}</td>
      <td className="p-2"><button title="Remove row" onClick={onRemove} className="rounded p-2 text-red-500 hover:bg-red-50"><Trash2 size={16} /></button></td>
    </tr>
  );
}
