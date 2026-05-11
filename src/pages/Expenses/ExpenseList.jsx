import GenericResourcePage from '../_shared/GenericResourcePage';
import { modules } from '../../utils/api';
import { money, date } from '../../utils/format';

export default function ExpenseList() {
  return <GenericResourcePage title="Expenses" subtitle="Operating expenses for IT service delivery" api={modules.expenses} searchKeys={['vendor', 'category']} fields={[
    { name: 'expense_date', label: 'Expense Date', required: true },
    { name: 'vendor', label: 'Vendor', required: true },
    { name: 'category', label: 'Category', required: true },
    { name: 'amount', label: 'Amount', type: 'number', required: true },
    { name: 'gst_amount', label: 'GST Amount', type: 'number' },
    { name: 'notes', label: 'Notes' }
  ]} columns={[
    { key: 'expense_date', label: 'Date', render: row => date(row.expense_date) },
    { key: 'vendor', label: 'Vendor' },
    { key: 'category', label: 'Category' },
    { key: 'amount', label: 'Amount', render: row => money(row.amount) },
    { key: 'gst_amount', label: 'GST', render: row => money(row.gst_amount) }
  ]} />;
}
