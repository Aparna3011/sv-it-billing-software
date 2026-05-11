import GenericResourcePage from '../_shared/GenericResourcePage';
import { modules } from '../../utils/api';
import { money, date } from '../../utils/format';

export default function ExpenseList() {
  return <GenericResourcePage title="Expenses" subtitle="Operating expenses for IT service delivery" api={modules.expenses} searchKeys={['vendor', 'category']} loadOptions={async () => ({
    gstRates: (await modules.gst.list()).filter(rate => rate.is_active).map(rate => ({ value: rate.rate, label: rate.label }))
  })} fields={[
    { name: 'expense_date', label: 'Expense Date', type: 'date', required: true, defaultValue: () => new Date().toISOString().slice(0, 10) },
    { name: 'vendor', label: 'Vendor', required: true },
    { name: 'category', label: 'Category', required: true },
    { name: 'amount', label: 'Amount', type: 'number', required: true },
    { name: 'gst_rate', label: 'GST Rate', kind: 'select', options: 'gstRates', type: 'number', defaultValue: 18 },
    { name: 'notes', label: 'Notes', kind: 'textarea' }
  ]} columns={[
    { key: 'expense_date', label: 'Date', render: row => date(row.expense_date) },
    { key: 'vendor', label: 'Vendor' },
    { key: 'category', label: 'Category' },
    { key: 'amount', label: 'Amount', render: row => money(row.amount) },
    { key: 'gst_rate', label: 'GST %' },
    { key: 'gst_amount', label: 'GST', render: row => money(row.gst_amount) }
  ]} />;
}
