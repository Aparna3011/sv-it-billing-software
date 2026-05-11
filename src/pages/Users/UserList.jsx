import GenericResourcePage from '../_shared/GenericResourcePage';
import { modules } from '../../utils/api';

export default function UserList() {
  return <GenericResourcePage title="Users" subtitle="Role-based access for super admins, accountants, and operators" api={modules.users} searchKeys={['name', 'email', 'role']} fields={[
    { name: 'name', label: 'Name', required: true },
    { name: 'email', label: 'Email', required: true },
    { name: 'password', label: 'Password', required: true },
    { name: 'role', label: 'Role', required: true }
  ]} columns={[
    { key: 'name', label: 'Name' }, { key: 'email', label: 'Email' }, { key: 'role', label: 'Role' }, { key: 'is_active', label: 'Active', render: row => row.is_active ? 'Yes' : 'No' }
  ]} />;
}
