import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from '@utils/notify';
import ContentArea from '../../components/layout/ContentArea';
import PageHeader from '../../components/layout/PageHeader';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/status/StatusBadge';
import PaymentModal from '../../components/modals/PaymentModal';
import { modules } from '../../utils/api';
import { money, date } from '../../utils/format';

export default function InvoiceDetail() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const load = () => modules.invoices.get(Number(id)).then(setInvoice).catch(error => toast.error(error.message));
  useEffect(() => { load(); }, [id]);
  async function exportPdf() {
    const toastId = toast.loading('Creating invoice PDF...');
    try {
      await modules.pdf.invoice(Number(id));
      toast.success('Invoice PDF exported', { id: toastId });
    } catch (error) {
      toast.error(error.message, { id: toastId });
    }
  }
  function shareEmail() {
    const subject = encodeURIComponent(`Invoice ${invoice?.invoice_no}`);
    const body = encodeURIComponent(`Dear ${invoice?.company_name || 'Client'},\n\nPlease find the invoice details attached/exported from SV IT Hub Billing.\n\nRegards`);
    window.location.href = `mailto:${invoice?.email || ''}?subject=${subject}&body=${body}`;
  }
  function shareWhatsApp() {
    const text = encodeURIComponent(`Invoice ${invoice?.invoice_no} for ${invoice?.company_name}: ${money(invoice?.grand_total)}. Balance due: ${money(invoice?.balance_due)}.`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  }
  return (
    <ContentArea>
      <PageHeader title={invoice?.invoice_no || 'Invoice'} subtitle={invoice?.company_name} actions={<div className="flex gap-2">
        <button onClick={exportPdf} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700">Export PDF</button>
        <button onClick={shareEmail} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700">Email</button>
        <button onClick={shareWhatsApp} className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700">WhatsApp</button>
        <button onClick={() => setPaymentOpen(true)} className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white">Record payment</button>
      </div>} />
      <div className="mb-4 grid grid-cols-5 gap-4 rounded-lg border bg-white p-4 text-sm">
        <div>Status<br /><StatusBadge status={invoice?.status} /></div>
        <div>Date<br /><strong>{date(invoice?.invoice_date)}</strong></div>
        <div>Total<br /><strong>{money(invoice?.grand_total)}</strong></div>
        <div>Paid<br /><strong>{money(invoice?.paid_amount)}</strong></div>
        <div>Due<br /><strong>{money(invoice?.balance_due)}</strong></div>
      </div>
      <DataTable data={invoice?.items || []} columns={[
        { accessorKey: 'name', header: 'Service' },
        { accessorKey: 'sac_code', header: 'SAC' },
        { accessorKey: 'qty', header: 'Qty' },
        { accessorKey: 'rate', header: 'Rate', cell: info => money(info.getValue()) },
        { accessorKey: 'line_total', header: 'Amount', cell: info => money(info.getValue()) }
      ]} />
      <PaymentModal open={paymentOpen} invoiceId={Number(id)} onClose={() => { setPaymentOpen(false); load(); }} />
    </ContentArea>
  );
}
