import GenericResourcePage from '../_shared/GenericResourcePage';
import StatusBadge from '../../components/status/StatusBadge';
import { modules } from '../../utils/api';
import { money, date } from '../../utils/format';

export default function RecurringList() {
  return <GenericResourcePage title="Recurring Billing" subtitle="Software AMC, hosting, domain, cloud, and SaaS subscription cycles" api={modules.recurring} searchKeys={['title', 'company_name']} loadOptions={async () => ({
    customers: await modules.customers.list(),
    services: await modules.services.list()
  })} fields={[
    { name: 'customer_id', label: 'Customer', kind: 'select', options: 'customers', type: 'number', required: true },
    { name: 'service_id', label: 'Service', kind: 'select', options: 'services', type: 'number' },
    { name: 'title', label: 'Title', required: true },
    { name: 'billing_cycle', label: 'Billing Cycle', kind: 'select', required: true, defaultValue: 'monthly', options: [
      { value: 'monthly', label: 'Monthly' },
      { value: 'quarterly', label: 'Quarterly' },
      { value: 'yearly', label: 'Yearly' }
    ] },
    { name: 'amount', label: 'Amount', type: 'number', required: true },
    { name: 'gst_rate', label: 'GST Rate', type: 'number', defaultValue: 18 },
    { name: 'next_invoice_date', label: 'Next Invoice Date', type: 'date', required: true },
    { name: 'status', label: 'Status', kind: 'select', defaultValue: 'active', options: [
      { value: 'active', label: 'Active' },
      { value: 'paused', label: 'Paused' }
    ] }
  ]} columns={[
    { key: 'title', label: 'Service' },
    { key: 'company_name', label: 'Customer' },
    { key: 'billing_cycle', label: 'Cycle' },
    { key: 'amount', label: 'Amount', render: row => money(row.amount) },
    { key: 'next_invoice_date', label: 'Next Date', render: row => date(row.next_invoice_date) },
    { key: 'status', label: 'Status', render: row => <StatusBadge status={row.status} /> }
  ]} />;
}
