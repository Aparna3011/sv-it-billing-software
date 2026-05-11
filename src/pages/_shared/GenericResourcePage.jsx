import { useEffect, useMemo, useState } from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import ContentArea from '../../components/layout/ContentArea';
import PageHeader from '../../components/layout/PageHeader';
import DataTable from '../../components/tables/DataTable';
import TableFilters from '../../components/tables/TableFilters';
import Modal from '../../components/modals/Modal';
import FormInput from '../../components/forms/FormInput';

export default function GenericResourcePage({ title, subtitle, api, fields, columns, searchKeys = [], extraAction }) {
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const schema = useMemo(() => z.object(Object.fromEntries(fields.filter(field => field.required).map(field => [field.name, z.coerce.string().min(1, `${field.label} is required`)]))).passthrough(), [fields]);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  async function load() {
    try {
      setRows(await api.list());
    } catch (error) {
      toast.error(error.message);
    }
  }

  useEffect(() => { load(); }, []);

  const filtered = rows.filter(row => !query || searchKeys.some(key => String(row[key] || '').toLowerCase().includes(query.toLowerCase())));
  const tableColumns = columns.map(col => ({ accessorKey: col.key, header: col.label, cell: info => col.render ? col.render(info.row.original) : info.getValue() }));

  async function save(values) {
    try {
      const clean = Object.fromEntries(fields.map(field => [field.name, field.type === 'number' ? Number(values[field.name] || 0) : values[field.name] || '']));
      await api.create(clean);
      toast.success(`${title} saved`);
      setOpen(false);
      reset();
      load();
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <ContentArea>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={extraAction || <button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-3 py-2 text-sm font-medium text-white"><Plus size={16} /> New</button>}
      />
      <TableFilters value={query} onChange={setQuery} />
      <DataTable data={filtered} columns={tableColumns} />
      <Modal open={open} title={`New ${title}`} onClose={() => setOpen(false)}>
        <form className="grid gap-4" onSubmit={handleSubmit(save)}>
          {fields.map(field => <FormInput key={field.name} label={field.label} type={field.type || 'text'} error={errors[field.name]} {...register(field.name)} />)}
          <button className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white">Save</button>
        </form>
      </Modal>
    </ContentArea>
  );
}
