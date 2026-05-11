import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import ContentArea from '../../components/layout/ContentArea';
import PageHeader from '../../components/layout/PageHeader';
import FormInput from '../../components/forms/FormInput';
import FormSelect from '../../components/forms/FormSelect';
import { modules } from '../../utils/api';

const today = new Date().toISOString().slice(0, 10);

export default function PaymentForm({ invoiceId, compact = false, onSaved }) {
  const [invoices, setInvoices] = useState([]);
  const [form, setForm] = useState({ invoice_id: invoiceId || '', payment_date: today, amount: 0, mode: 'bank_transfer', reference_no: '', notes: '' });
  useEffect(() => { modules.invoices.list().then(setInvoices).catch(error => toast.error(error.message)); }, []);
  async function save(event) {
    event.preventDefault();
    try {
      await modules.payments.create({ ...form, invoice_id: Number(form.invoice_id), amount: Number(form.amount) });
      toast.success('Payment recorded');
      onSaved?.();
    } catch (error) {
      toast.error(error.message);
    }
  }
  const content = (
    <form onSubmit={save} className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5">
      <FormSelect label="Invoice" value={form.invoice_id} onChange={event => setForm({ ...form, invoice_id: event.target.value })}>
        <option value="">Select invoice</option>
        {invoices.filter(row => row.balance_due > 0).map(row => <option key={row.id} value={row.id}>{row.invoice_no} - {row.company_name}</option>)}
      </FormSelect>
      <FormInput label="Payment Date" type="date" value={form.payment_date} onChange={event => setForm({ ...form, payment_date: event.target.value })} />
      <FormInput label="Amount" type="number" value={form.amount} onChange={event => setForm({ ...form, amount: event.target.value })} />
      <FormSelect label="Mode" value={form.mode} onChange={event => setForm({ ...form, mode: event.target.value })}>
        <option value="bank_transfer">Bank Transfer</option><option value="upi">UPI</option><option value="cash">Cash</option><option value="cheque">Cheque</option>
      </FormSelect>
      <FormInput label="Reference No" value={form.reference_no} onChange={event => setForm({ ...form, reference_no: event.target.value })} />
      <button className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white">Record payment</button>
    </form>
  );
  if (compact) return content;
  return <ContentArea><PageHeader title="Record Payment" subtitle="Partial and full payments are supported" />{content}</ContentArea>;
}
