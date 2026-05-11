import { Link } from 'react-router-dom';
import { FilePlus2 } from 'lucide-react';
import GenericResourcePage from '../_shared/GenericResourcePage';
import StatusBadge from '../../components/status/StatusBadge';
import { modules } from '../../utils/api';
import { money, date } from '../../utils/format';

export default function QuotationList() {
  return <GenericResourcePage title="Quotations" subtitle="Proposals for software services and consulting engagements" api={modules.quotations} searchKeys={['quotation_no', 'company_name']} fields={[
    { name: 'customer_id', label: 'Customer ID', type: 'number', required: true },
    { name: 'quotation_date', label: 'Quotation Date', required: true },
    { name: 'notes', label: 'Notes' }
  ]} columns={[
    { key: 'quotation_no', label: 'Quotation', render: row => <Link className="font-medium text-teal-700" to={`/quotations/${row.id}`}>{row.quotation_no}</Link> },
    { key: 'company_name', label: 'Customer' },
    { key: 'quotation_date', label: 'Date', render: row => date(row.quotation_date) },
    { key: 'grand_total', label: 'Total', render: row => money(row.grand_total) },
    { key: 'status', label: 'Status', render: row => <StatusBadge status={row.status} /> }
  ]} extraAction={<Link to="/quotations/new" className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-3 py-2 text-sm font-medium text-white"><FilePlus2 size={16} /> New quotation</Link>} />;
}
