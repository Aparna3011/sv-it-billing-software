import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import toast from '@utils/notify';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import ContentArea from '../../components/layout/ContentArea';
import PageHeader from '../../components/layout/PageHeader';
import DataTable from '../../components/tables/DataTable';
import TableFilters from '../../components/tables/TableFilters';
import Modal from '../../components/modals/Modal';
import FormInput from '../../components/forms/FormInput';
import FormSelect from '../../components/forms/FormSelect';
import FormTextarea from '../../components/forms/FormTextarea';

export default function GenericResourcePage({ title, subtitle, api, fields, columns, searchKeys = [], extraAction, getViewPath, rowActions, loadOptions }) {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [viewRow, setViewRow] = useState(null);
  const [editingRow, setEditingRow] = useState(null);
  const [options, setOptions] = useState({});
  const schema = useMemo(() => z.object(Object.fromEntries(fields
    .filter(field => field.required && (!editingRow || field.requiredOnEdit !== false))
    .map(field => [field.name, z.coerce.string().min(1, `${field.label} is required`)]))).passthrough(), [fields, editingRow]);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  async function load() {
    try {
      setRows(await api.list());
    } catch (error) {
      toast.error(error.message);
    }
  }

  useEffect(() => {
    load();
    if (loadOptions) loadOptions().then(setOptions).catch(error => toast.error(error.message));
  }, []);

  const filtered = rows.filter(row => !query || searchKeys.some(key => String(row[key] || '').toLowerCase().includes(query.toLowerCase())));
  const tableColumns = [
    ...columns.map(col => ({ accessorKey: col.key, header: col.label, cell: info => col.render ? col.render(info.row.original) : info.getValue() })),
    {
      id: 'actions',
      header: 'Actions',
      cell: info => {
        const row = info.row.original;
        return (
          <div className="flex items-center gap-1">
            <button title="View" onClick={() => view(row)} className="rounded p-1.5 text-slate-500 hover:bg-slate-100"><Eye size={16} /></button>
            {rowActions?.(row)}
            {api.update && <button title="Edit" onClick={() => startEdit(row)} className="rounded p-1.5 text-slate-500 hover:bg-slate-100"><Pencil size={16} /></button>}
            {api.delete && <button title="Delete" onClick={() => remove(row)} className="rounded p-1.5 text-red-500 hover:bg-red-50"><Trash2 size={16} /></button>}
          </div>
        );
      }
    }
  ];

  function startCreate() {
    setEditingRow(null);
    reset(defaultValues());
    setOpen(true);
  }

  function startEdit(row) {
    setEditingRow(row);
    reset(defaultValues(row));
    setOpen(true);
  }

  function view(row) {
    if (getViewPath) navigate(getViewPath(row));
    else setViewRow(row);
  }

  function defaultValues(row = {}) {
    return Object.fromEntries(fields.map(field => {
      const fallback = typeof field.defaultValue === 'function' ? field.defaultValue() : field.defaultValue;
      return [field.name, row[field.name] ?? fallback ?? ''];
    }));
  }

  async function save(values) {
    try {
      const clean = Object.fromEntries(fields.map(field => [field.name, field.type === 'number' ? Number(values[field.name] || 0) : values[field.name] || '']));
      if (editingRow) await api.update({ id: editingRow.id, ...clean });
      else await api.create(clean);
      toast.success(editingRow ? `${title} updated` : `${title} saved`);
      setOpen(false);
      setEditingRow(null);
      reset();
      load();
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function remove(row) {
    const recordName = row.name || row.company_name || row.quotation_no || row.label || 'this record';
    toast.confirm({
      title: `Delete ${recordName}?`,
      message: 'This will remove it from active lists.',
      confirmText: 'Delete',
      onConfirm: async () => {
        const toastId = toast.loading(`Deleting ${recordName}...`);
        try {
          await api.delete(row.id);
          toast.success(`${title} deleted`, { id: toastId });
          load();
        } catch (error) {
          toast.error(error.message, { id: toastId });
        }
      }
    });
  }

  return (
    <ContentArea>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={extraAction || <button onClick={startCreate} className="inline-flex items-center gap-2 rounded-md bg-teal-700 px-3 py-2 text-sm font-medium text-white"><Plus size={16} /> New</button>}
      />
      <TableFilters value={query} onChange={setQuery} />
      <DataTable data={filtered} columns={tableColumns} />
      <Modal open={open} title={`${editingRow ? 'Edit' : 'New'} ${title}`} onClose={() => setOpen(false)}>
        <form className="flex flex-col gap-4 max-h-[calc(90vh-8rem)]" onSubmit={handleSubmit(save)}>
          <div className="flex-1 overflow-y-auto pr-2">
            <div className="space-y-4">
              {fields.map(field => renderField(field, register, errors, options))}
            </div>
          </div>
          <button className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white flex-shrink-0">Save</button>
        </form>
      </Modal>
      <Modal open={Boolean(viewRow)} title={`${title} Details`} onClose={() => setViewRow(null)}>
        <div className="grid gap-3 text-sm">
          {viewRow && fields.map(field => (
            <div key={field.name} className="rounded-md border border-slate-200 p-3">
              <div className="text-xs font-semibold uppercase text-slate-500">{field.label}</div>
              <div className="mt-1 text-slate-900">{String(viewRow[field.name] ?? '-')}</div>
            </div>
          ))}
        </div>
      </Modal>
    </ContentArea>
  );
}

function renderField(field, register, errors, options) {
  if (field.kind === 'textarea') {
    return <FormTextarea key={field.name} label={field.label} error={errors[field.name]} {...register(field.name)} />;
  }
  if (field.kind === 'select') {
    const choices = typeof field.options === 'string' ? options[field.options] || [] : field.options || [];
    return (
      <FormSelect key={field.name} label={field.label} error={errors[field.name]} {...register(field.name)}>
        <option value="">Select {field.label}</option>
        {choices.map(choice => {
          const value = choice.value ?? choice.id;
          const label = choice.label ?? choice.name ?? choice.company_name ?? choice.title;
          return <option key={value} value={value}>{label}</option>;
        })}
      </FormSelect>
    );
  }
  return <FormInput key={field.name} label={field.label} type={field.type || 'text'} error={errors[field.name]} {...register(field.name)} />;
}
