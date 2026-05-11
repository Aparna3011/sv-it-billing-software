import ReportTable from '../_shared/ReportTable';
import { modules } from '../../utils/api';
export default function Numbering() {
  return <ReportTable title="Numbering" subtitle="Current numbering settings" load={modules.settings.list} columns={[{ key: 'key', label: 'Key' }, { key: 'value', label: 'Value' }]} />;
}
