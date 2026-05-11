import GenericResourcePage from '../_shared/GenericResourcePage';
import StatusBadge from '../../components/status/StatusBadge';
import { modules } from '../../utils/api';
import { date } from '../../utils/format';

export default function ProjectList() {
  return <GenericResourcePage title="Projects / Work Orders" subtitle="Track approved quotation work, delivery status, deadlines, developers, and completion" api={modules.projects} searchKeys={['project_no', 'title', 'company_name', 'assigned_to']} loadOptions={async () => ({
    customers: await modules.customers.list(),
    quotations: (await modules.quotations.list()).map(row => ({ value: row.id, label: `${row.quotation_no} - ${row.company_name}` })),
    invoices: (await modules.invoices.list()).map(row => ({ value: row.id, label: `${row.invoice_no} - ${row.company_name}` }))
  })} fields={[
    { name: 'customer_id', label: 'Client', kind: 'select', options: 'customers', type: 'number', required: true },
    { name: 'quotation_id', label: 'Quotation', kind: 'select', options: 'quotations', type: 'number' },
    { name: 'invoice_id', label: 'Invoice', kind: 'select', options: 'invoices', type: 'number' },
    { name: 'title', label: 'Project Title', required: true },
    { name: 'status', label: 'Status', kind: 'select', defaultValue: 'not_started', options: [
      { value: 'not_started', label: 'Not Started' },
      { value: 'in_progress', label: 'In Progress' },
      { value: 'on_hold', label: 'On Hold' },
      { value: 'completed', label: 'Completed' },
      { value: 'cancelled', label: 'Cancelled' }
    ] },
    { name: 'start_date', label: 'Start Date', type: 'date', defaultValue: () => new Date().toISOString().slice(0, 10) },
    { name: 'deadline', label: 'Deadline', type: 'date' },
    { name: 'assigned_to', label: 'Assigned Developer' },
    { name: 'completion_percent', label: 'Completion %', type: 'number', defaultValue: 0 },
    { name: 'notes', label: 'Notes', kind: 'textarea' }
  ]} columns={[
    { key: 'project_no', label: 'Work Order' },
    { key: 'title', label: 'Project' },
    { key: 'company_name', label: 'Client' },
    { key: 'assigned_to', label: 'Developer' },
    { key: 'deadline', label: 'Deadline', render: row => date(row.deadline) },
    { key: 'completion_percent', label: 'Done %' },
    { key: 'status', label: 'Status', render: row => <StatusBadge status={row.status} /> }
  ]} />;
}
