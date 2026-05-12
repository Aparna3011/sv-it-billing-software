import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from '@utils/notify';
import ContentArea from '../../components/layout/ContentArea';
import PageHeader from '../../components/layout/PageHeader';
import CustomerSelect from '../../components/forms/CustomerSelect';
import FormInput from '../../components/forms/FormInput';
import FormTextarea from '../../components/forms/FormTextarea';
import LineItemTable from '../../components/forms/LineItemTable';
import { modules } from '../../utils/api';

const today = new Date().toISOString().slice(0, 10);

export default function DocumentForm({ type }) {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [gstRates, setGstRates] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({ customer_id: '', invoice_date: today, quotation_date: today, discount: 0, notes: '', items: [{ name: '', qty: 1, rate: 0, gst_rate: 18, sac_code: '998314', billing_type: 'Service' }] });

  useEffect(() => {
   Promise.all([
modules.customers.list(),
modules.services.list(),
modules.gst.list()
]).then(([customerRows, serviceRows, gstRows]) => {

setCustomers(customerRows);

setServices(serviceRows);

setGstRates(gstRows);

}).catch(error => toast.error(error.message));

  }, []);

  async function save(event, exportPdf = false) {
    event.preventDefault();
    try {
      const payload = { ...form, customer_id: Number(form.customer_id), discount: Number(form.discount || 0) };
      const saved = type === 'quotation' ? await modules.quotations.create(payload) : await modules.invoices.create(payload);
      toast.success(`${type === 'quotation' ? 'Quotation' : 'Invoice'} created`);
      if (exportPdf) {
        const toastId = toast.loading('Creating PDF...');
        try {
          await modules.pdf[type](saved.id);
          toast.success('PDF exported', { id: toastId });
        } catch (error) {
          toast.error(error.message, { id: toastId });
        }
      }
      navigate(type === 'quotation' ? `/quotations/${saved.id}` : `/invoices/${saved.id}`);
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <ContentArea>
      <PageHeader title={type === 'quotation' ? 'New Quotation' : 'New Invoice'} subtitle="Create GST-compliant software service billing documents" />
      <form onSubmit={save} className="grid gap-5 rounded-lg border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-3 gap-4">
          <label>
            <span className="mb-1 block text-sm font-medium text-slate-700">Customer</span>
            <CustomerSelect customers={customers} value={form.customer_id} onChange={customer_id => setForm({ ...form, customer_id })} />
          </label>
          <FormInput label={type === 'quotation' ? 'Quotation Date' : 'Invoice Date'} type="date" value={type === 'quotation' ? form.quotation_date : form.invoice_date} onChange={event => setForm({ ...form, [type === 'quotation' ? 'quotation_date' : 'invoice_date']: event.target.value })} />
          <FormInput label="Discount" type="number" value={form.discount} onChange={event => setForm({ ...form, discount: Number(event.target.value) })} />
        </div>
        <LineItemTable items={form.items} services={services} discount={form.discount} gst={gstRates} onChange={items => setForm({ ...form, items })} />
        <FormTextarea label="Notes" value={form.notes} onChange={event => setForm({ ...form, notes: event.target.value })} />
        <div className="flex gap-3"><button type="submit" onClick={event => save(event, false)} className="rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white">Save document</button><button type="button" onClick={event => save(event, true)} className="rounded-md border border-teal-700 px-4 py-2 text-sm font-semibold text-teal-700">Save and Export PDF</button></div>
      </form>
    </ContentArea>
  );
}
