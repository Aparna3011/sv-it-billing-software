import { Link } from 'react-router-dom';
import { FilePlus2, IndianRupee, Settings2, Users } from 'lucide-react';
import ContentArea from '../../components/layout/ContentArea';
import PageHeader from '../../components/layout/PageHeader';

const cards = [
  {
    title: 'Customers',
    text: 'Add, view, edit, or soft-delete GST customers and billing contacts.',
    icon: Users,
    to: '/customers',
    action: 'Manage customers'
  },
  {
    title: 'Services',
    text: 'Maintain software services, SaaS subscriptions, hosting, AMC, and consulting rates.',
    icon: Settings2,
    to: '/services',
    action: 'Manage services'
  },
  {
    title: 'GST Rates',
    text: 'Create or deactivate GST rates used in billing line items.',
    icon: IndianRupee,
    to: '/gst-rates',
    action: 'Manage GST'
  },
  {
    title: 'Quotations',
    text: 'Create quotations, approve them, convert them to invoices, and export PDFs.',
    icon: FilePlus2,
    to: '/quotations',
    action: 'Manage quotations'
  }
];

export default function AdminPanel() {
  return (
    <ContentArea>
      <PageHeader title="Admin Panel" subtitle="Control master data and billing setup from one workspace" />
      <div className="grid grid-cols-2 gap-5">
        {cards.map(card => {
          const Icon = card.icon;
          return (
            <Link key={card.title} to={card.to} className="rounded-lg border border-slate-200 bg-white p-5 transition hover:border-teal-600 hover:shadow-sm">
              <div className="flex items-start gap-4">
                <div className="grid h-11 w-11 place-items-center rounded-md bg-teal-700 text-white"><Icon size={21} /></div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-950">{card.title}</h2>
                  <p className="mt-1 text-sm leading-6 text-slate-500">{card.text}</p>
                  <div className="mt-4 text-sm font-semibold text-teal-700">{card.action}</div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="font-semibold text-slate-950">Quick Create</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link to="/customers" className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:border-teal-600">Add Customer</Link>
          <Link to="/services" className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:border-teal-600">Add Service</Link>
          <Link to="/gst-rates" className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:border-teal-600">Add GST Rate</Link>
          <Link to="/quotations/new" className="rounded-md bg-teal-700 px-3 py-2 text-sm font-medium text-white">Create Quotation</Link>
        </div>
      </div>
    </ContentArea>
  );
}
