import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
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
  return (
    <ContentArea>
      <PageHeader title={invoice?.invoice_no || 'Invoice'} subtitle={invoice?.company_name} actions={<button onClick={() => setPaymentOpen(true)} className="rounded-md bg-teal-700 px-3 py-2 text-sm text-white">Record payment</button>} />
      <div className="mb-4 grid grid-cols-5 gap-4 rounded-lg border bg-white p-4 text-sm">
        <div>Status<br /><StatusBadge status={invoice?.status} /></div>
        <div>Date<br /><strong>{date(invoice?.invoice_date)}</strong></div>
        <div>Total<br /><strong>{money(invoice?.grand_total)}</strong></div>
        <div>Paid<br /><strong>{money(invoice?.paid_amount)}</strong></div>
        <div>Due<br /><strong>{money(invoice?.balance_due)}</strong></div>
      </div>
      <DataTable data={invoice?.items || []} columns={[
        { accessorKey: 'name', header: 'Service' },
        { accessorKey: 'hsn_sac', header: 'SAC' },
        { accessorKey: 'qty', header: 'Qty' },
        { accessorKey: 'rate', header: 'Rate', cell: info => money(info.getValue()) },
        { accessorKey: 'line_total', header: 'Amount', cell: info => money(info.getValue()) }
      ]} />
      <PaymentModal open={paymentOpen} invoiceId={Number(id)} onClose={() => { setPaymentOpen(false); load(); }} />
    </ContentArea>
  );
}
