import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from '@utils/notify';
import ContentArea from '../../components/layout/ContentArea';
import PageHeader from '../../components/layout/PageHeader';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/status/StatusBadge';
import { modules } from '../../utils/api';
import { money, date } from '../../utils/format';

export default function QuotationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quotation, setQuotation] = useState(null);
  const load = () => modules.quotations.get(Number(id)).then(setQuotation).catch(error => toast.error(error.message));
  useEffect(() => { load(); }, [id]);
  async function action(fn, message) {
    try {
      const result = await fn(Number(id));
      toast.success(message);
      if (result?.invoice_no) navigate(`/invoices/${result.id}`);
      else load();
    } catch (error) {
      toast.error(error.message);
    }
  }
  async function exportPdf() {
    const toastId = toast.loading('Creating quotation PDF...');
    try {
      await modules.pdf.quotation(Number(id));
      toast.success('Quotation PDF exported', { id: toastId });
    } catch (error) {
      toast.error(error.message, { id: toastId });
    }
  }
  async function shareEmail() {
    const subject = encodeURIComponent(`Quotation ${quotation?.quotation_no}`);
    const body = encodeURIComponent(`Dear ${quotation?.company_name || 'Client'},\n\nPlease find the quotation details attached/exported from SV IT Hub Billing.\n\nRegards`);
    window.location.href = `mailto:${quotation?.email || ''}?subject=${subject}&body=${body}`;
  }
  function shareWhatsApp() {
    const text = encodeURIComponent(`Quotation ${quotation?.quotation_no} for ${quotation?.company_name}: ${money(quotation?.grand_total)}.`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  }
  async function createProject() {
    if (!quotation) return;
    const toastId = toast.loading('Creating work order...');
    try {
      await modules.projects.create({
        customer_id: quotation.customer_id,
        quotation_id: quotation.id,
        title: quotation.items?.[0]?.name || `Work for ${quotation.quotation_no}`,
        status: 'not_started',
        start_date: new Date().toISOString().slice(0, 10),
        completion_percent: 0,
        notes: quotation.notes || ''
      });
      toast.success('Work order created', { id: toastId });
      navigate('/projects');
    } catch (error) {
      toast.error(error.message, { id: toastId });
    }
  }
  return (
    <ContentArea>
      <PageHeader title={quotation?.quotation_no || 'Quotation'} subtitle={quotation?.company_name} actions={<div className="flex gap-2">
        <button onClick={exportPdf} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700">Export PDF</button>
        <button onClick={shareEmail} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700">Email</button>
        <button onClick={shareWhatsApp} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700">WhatsApp</button>
        <button onClick={() => action(modules.quotations.approve, 'Quotation approved')} className="rounded-md bg-emerald-600 px-3 py-2 text-sm text-white">Approve</button>
        <button onClick={createProject} className="rounded-md border border-teal-700 px-3 py-2 text-sm font-medium text-teal-700">Create Work Order</button>
        <button onClick={() => action(modules.quotations.convert, 'Converted to invoice')} className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white">Convert</button>
      </div>} />
      <div className="mb-4 grid grid-cols-4 gap-4 rounded-lg border bg-white p-4 text-sm">
        <div>Status<br /><StatusBadge status={quotation?.status} /></div>
        <div>Date<br /><strong>{date(quotation?.quotation_date)}</strong></div>
        <div>Total<br /><strong>{money(quotation?.grand_total)}</strong></div>
        <div>GST<br /><strong>{money(quotation?.tax_total)}</strong></div>
      </div>
      <DataTable data={quotation?.items || []} columns={[
        { accessorKey: 'name', header: 'Service' },
        { accessorKey: 'sac_code', header: 'SAC' },
        { accessorKey: 'qty', header: 'Qty' },
        { accessorKey: 'rate', header: 'Rate', cell: info => money(info.getValue()) },
        { accessorKey: 'line_total', header: 'Amount', cell: info => money(info.getValue()) }
      ]} />
    </ContentArea>
  );
}
