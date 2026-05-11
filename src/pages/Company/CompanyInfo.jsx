import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import ContentArea from '../../components/layout/ContentArea';
import PageHeader from '../../components/layout/PageHeader';
import FormInput from '../../components/forms/FormInput';
import FormTextarea from '../../components/forms/FormTextarea';
import { modules } from '../../utils/api';

export default function CompanyInfo() {
  const { register, handleSubmit, reset } = useForm();
  useEffect(() => { modules.company.get().then(reset).catch(error => toast.error(error.message)); }, [reset]);
  async function save(values) {
    try {
      await modules.company.update(values);
      toast.success('Company profile updated');
    } catch (error) {
      toast.error(error.message);
    }
  }
  return (
    <ContentArea>
      <PageHeader title="Company Info" subtitle="Business, GST, bank, and invoice identity" />
      <form onSubmit={handleSubmit(save)} className="grid max-w-4xl grid-cols-2 gap-4 rounded-lg border border-slate-200 bg-white p-5">
        <FormInput label="Company Name" {...register('name')} />
        <FormInput label="Legal Name" {...register('legal_name')} />
        <FormInput label="GSTIN" {...register('gstin')} />
        <FormInput label="State" {...register('state')} />
        <FormInput label="Email" {...register('email')} />
        <FormInput label="Phone" {...register('phone')} />
        <div className="col-span-2"><FormTextarea label="Address" {...register('address')} /></div>
        <FormInput label="Bank Name" {...register('bank_name')} />
        <FormInput label="Bank Account" {...register('bank_account')} />
        <FormInput label="IFSC" {...register('ifsc')} />
        <FormInput label="UPI ID" {...register('upi_id')} />
        <div className="col-span-2"><button className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white">Save company info</button></div>
      </form>
    </ContentArea>
  );
}
