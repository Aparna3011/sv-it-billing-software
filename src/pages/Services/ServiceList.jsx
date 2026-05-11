import GenericResourcePage from '../_shared/GenericResourcePage';
import { modules } from '../../utils/api';
import { money } from '../../utils/format';

export default function ServiceList() {
  return <GenericResourcePage title="Services" subtitle="Software services, SaaS, hosting, cloud, consulting, and AMC offerings" api={modules.services} searchKeys={['name', 'category']} fields={[
    { name: 'name', label: 'Service Name', required: true },
    { name: 'description', label: 'Description' },
    { name: 'hsn_sac', label: 'HSN/SAC' },
    { name: 'unit', label: 'Unit' },
    { name: 'rate', label: 'Rate', type: 'number' },
    { name: 'gst_rate', label: 'GST Rate', type: 'number' },
    { name: 'category', label: 'Category' }
  ]} columns={[
    { key: 'name', label: 'Service' },
    { key: 'category', label: 'Category' },
    { key: 'hsn_sac', label: 'SAC' },
    { key: 'rate', label: 'Rate', render: row => money(row.rate) },
    { key: 'gst_rate', label: 'GST %' }
  ]} />;
}
