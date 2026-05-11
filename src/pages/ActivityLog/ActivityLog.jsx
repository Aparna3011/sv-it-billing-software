import ReportTable from '../_shared/ReportTable';
import { modules } from '../../utils/api';
import { date } from '../../utils/format';
export default function ActivityLog() {
  return <ReportTable title="Activity Log" subtitle="Audited business actions" load={modules.activity.list} columns={[
    { key: 'created_at', label: 'Date', render: row => date(row.created_at) }, { key: 'action', label: 'Action' }, { key: 'entity_type', label: 'Entity' }, { key: 'message', label: 'Message' }
  ]} />;
}
