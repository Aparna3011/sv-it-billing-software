import { Link } from 'react-router-dom';
import { CreditCard } from 'lucide-react';
import GenericResourcePage from '../_shared/GenericResourcePage';
import { modules } from '../../utils/api';
import { money, date } from '../../utils/format';

export default function PaymentList() {
  return <GenericResourcePage title="Payments" subtitle="Customer receipts and invoice settlement history" api={modules.payments} searchKeys={['payment_no', 'invoice_no', 'company_name']} fields={[
    { name: 'invoice_id', label: 'Invoice ID', type: 'number', required: true },
    { name: 'amount', label: 'Amount', type: 'number', required: true },
    { name: 'payment_date', label: 'Payment Date', required: true },
    { name: 'mode', label: 'Mode' }
  ]} columns={[
    { key: 'payment_no', label: 'Payment' },
    { key: 'invoice_no', label: 'Invoice' },
    { key: 'company_name', label: 'Customer' },
    { key: 'payment_date', label: 'Date', render: row => date(row.payment_date) },
    { key: 'amount', label: 'Amount', render: row => money(row.amount) },
    { key: 'mode', label: 'Mode' }
  ]} extraAction={<Link to="/payments/new" className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-3 py-2 text-sm font-medium text-white"><CreditCard size={16} /> Record payment</Link>} />;
}
