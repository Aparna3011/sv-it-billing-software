import GenericResourcePage from '../_shared/GenericResourcePage';
import { modules } from '../../utils/api';
import { money, date } from '../../utils/format';

export default function PurchaseList() {
  return <GenericResourcePage 
    title="Purchase Bills" 
    subtitle="Vendor software, hosting, SaaS, cloud, and digital service bills" 
    api={modules.purchases} 
    searchKeys={['vendor', 'service_name', 'bill_no']} 
    loadOptions={async () => ({
      gstRates: (await modules.gst.list()).filter(rate => rate.is_active).map(rate => ({ value: rate.rate, label: rate.label }))
    })} 
    fields={[
      { name: 'bill_date', label: 'Bill Date', type: 'date', required: true, defaultValue: () => new Date().toISOString().slice(0, 10) },
      { name: 'bill_no', label: 'Bill No', disabled: true, defaultValue: async () => (await modules.call('numbering:nextBillNo', { date: new Date().toISOString().slice(0, 10) })) },
      { name: 'vendor', label: 'Vendor', required: true },
      { name: 'service_name', label: 'Service Name', required: true },
      { name: 'amount', label: 'Amount', type: 'number', required: true },
      { name: 'gst_rate', label: 'GST Rate', kind: 'select', options: 'gstRates', type: 'number', defaultValue: 18 },
      { name: 'notes', label: 'Notes', kind: 'textarea' }
    ]} 
    columns={[
      { key: 'bill_date', label: 'Date', render: row => date(row.bill_date) },
      { key: 'vendor', label: 'Vendor' },
      { key: 'service_name', label: 'Service' },
      { key: 'bill_no', label: 'Bill No' },
      { key: 'amount', label: 'Amount', render: row => money(row.amount) },
      { key: 'gst_rate', label: 'GST %' },
      { key: 'gst_amount', label: 'GST', render: row => money(row.gst_amount) }
    ]} 
  />;
}
