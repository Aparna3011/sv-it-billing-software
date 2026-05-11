import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import ContentArea from '../../components/layout/ContentArea';
import PageHeader from '../../components/layout/PageHeader';
import DataTable from '../../components/tables/DataTable';
import StatusBadge from '../../components/status/StatusBadge';
import { modules } from '../../utils/api';
import { money, date } from '../../utils/format';

export default function Dashboard() {
  const [data, setData] = useState(null);
  useEffect(() => { modules.dashboard().then(setData).catch(error => toast.error(error.message)); }, []);
  const metrics = [
    ['Revenue', money(data?.revenue)],
    ['Outstanding', money(data?.outstanding)],
    ['Customers', data?.customers || 0],
    ['Invoices', data?.invoices || 0]
  ];
  return (
    <ContentArea>
      <PageHeader title="Dashboard" subtitle="GST billing, receivables, and service revenue at a glance" />
      <div className="grid grid-cols-4 gap-4">
        {metrics.map(([label, value]) => <div key={label} className="rounded-lg border border-slate-200 bg-white p-5"><div className="text-sm text-slate-500">{label}</div><div className="mt-2 text-2xl font-semibold">{value}</div></div>)}
      </div>
      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-4 font-semibold">Monthly revenue</h2>
        <div className="h-72">
          <ResponsiveContainer>
            <AreaChart data={data?.monthlyRevenue || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip formatter={value => money(value)} />
              <Area dataKey="revenue" stroke="#0f766e" fill="#99f6e4" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="mt-6">
        <DataTable data={data?.recentInvoices || []} columns={[
          { accessorKey: 'invoice_no', header: 'Invoice' },
          { accessorKey: 'company_name', header: 'Customer' },
          { accessorKey: 'invoice_date', header: 'Date', cell: info => date(info.getValue()) },
          { accessorKey: 'grand_total', header: 'Total', cell: info => money(info.getValue()) },
          { accessorKey: 'status', header: 'Status', cell: info => <StatusBadge status={info.getValue()} /> }
        ]} />
      </div>
    </ContentArea>
  );
}
