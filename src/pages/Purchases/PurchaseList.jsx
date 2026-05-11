import GenericResourcePage from '../_shared/GenericResourcePage';
import { modules } from '../../utils/api';
import { money, date } from '../../utils/format';

export default function PurchaseList() {
  return <GenericResourcePage title="Purchase Bills" subtitle="Vendor software, hosting, SaaS, cloud, and digital service bills" api={modules.purchases} searchKeys={['vendor', 'service_name', 'bill_no']} fields={[
    { name: 'bill_date', label: 'Bill Date', required: true },
    { name: 'vendor', label: 'Vendor', required: true },
    { name: 'bill_no', label: 'Bill No' },
    { name: 'service_name', label: 'Service Name', required: true },
    { name: 'amount', label: 'Amount', type: 'number', required: true },
    { name: 'gst_amount', label: 'GST Amount', type: 'number' },
    { name: 'notes', label: 'Notes' }
  ]} columns={[
    { key: 'bill_date', label: 'Date', render: row => date(row.bill_date) },
    { key: 'vendor', label: 'Vendor' },
    { key: 'service_name', label: 'Service' },
    { key: 'bill_no', label: 'Bill No' },
    { key: 'amount', label: 'Amount', render: row => money(row.amount) },
    { key: 'gst_amount', label: 'GST', render: row => money(row.gst_amount) }
  ]} />;
}
