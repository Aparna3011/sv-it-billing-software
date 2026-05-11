import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import ContentArea from '../../components/layout/ContentArea';
import PageHeader from '../../components/layout/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { modules } from '../../utils/api';

export default function BackupRestore() {
  const [rows, setRows] = useState([]);
  const load = () => modules.backup.list().then(setRows).catch(error => toast.error(error.message));
  useEffect(() => { load(); }, []);
  async function create() {
    try {
      await modules.backup.create('manual');
      toast.success('Backup created');
      load();
    } catch (error) {
      toast.error(error.message);
    }
  }
  return <ContentArea><PageHeader title="Backup & Restore" subtitle="Local SQLite backup files" actions={<button onClick={create} className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white">Create backup</button>} /><DataTable data={rows} columns={[
    { accessorKey: 'filename', header: 'File' }, { accessorKey: 'size', header: 'Size' }, { accessorKey: 'created', header: 'Created' }
  ]} /></ContentArea>;
}
