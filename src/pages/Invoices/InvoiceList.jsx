import { Link } from 'react-router-dom';
import { FileDown, FilePlus2 } from 'lucide-react';
import toast from '@utils/notify';
import GenericResourcePage from '../_shared/GenericResourcePage';
import StatusBadge from '../../components/status/StatusBadge';
import { modules } from '../../utils/api';
import { money, date } from '../../utils/format';

export default function InvoiceList() {
  async function exportPdf(row) {
    const toastId = toast.loading('Creating invoice PDF...');
    try {
      await modules.pdf.invoice(row.id);
      toast.success('Invoice PDF exported', { id: toastId });
    } catch (error) {
      toast.error(error.message, { id: toastId });
    }
  }

  return <GenericResourcePage title="Invoices" subtitle="Tax invoices with GST split, payments, dues, and overdue status" api={modules.invoices} searchKeys={['invoice_no', 'company_name']} fields={[
    { name: 'customer_id', label: 'Customer ID', type: 'number', required: true },
    { name: 'invoice_date', label: 'Invoice Date', required: true },
    { name: 'notes', label: 'Notes' }
  ]} columns={[
    { key: 'invoice_no', label: 'Invoice', render: row => <Link className="font-medium text-teal-700" to={`/invoices/${row.id}`}>{row.invoice_no}</Link> },
    { key: 'company_name', label: 'Customer' },
    { key: 'invoice_date', label: 'Date', render: row => date(row.invoice_date) },
    { key: 'grand_total', label: 'Total', render: row => money(row.grand_total) },
    { key: 'balance_due', label: 'Due', render: row => money(row.balance_due) },
    { key: 'display_status', label: 'Status', render: row => <StatusBadge status={row.display_status || row.status} /> }
  ]} getViewPath={row => `/invoices/${row.id}`} rowActions={row => (
    <button title="Export PDF" onClick={() => exportPdf(row)} className="rounded p-1.5 text-teal-700 hover:bg-teal-50"><FileDown size={16} /></button>
  )} extraAction={<Link to="/invoices/new" className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-3 py-2 text-sm font-medium text-white"><FilePlus2 size={16} /> New invoice</Link>} />;
}
