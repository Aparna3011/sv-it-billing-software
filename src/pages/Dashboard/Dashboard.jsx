import { useEffect, useState } from 'react';
import toast from '@utils/notify';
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
    ['Total Sales', money(data?.revenue)],
    ['This Month', money(data?.monthlyRevenue)],
    ['Pending Payments', money(data?.outstanding)],
    ['Unpaid Invoices', data?.unpaidInvoices || 0],
    ['Active Clients', data?.customers || 0],
    ['Active AMC Clients', data?.activeRecurringClients || 0]
  ];
  return (
    <ContentArea>
      <PageHeader title="Dashboard" subtitle="GST billing, receivables, and service revenue at a glance" />
      <div className="grid grid-cols-3 gap-4">
        {metrics.map(([label, value]) => <div key={label} className="rounded-lg border border-slate-200 bg-white p-5"><div className="text-sm text-slate-500">{label}</div><div className="mt-2 text-2xl font-semibold">{value}</div></div>)}
      </div>
      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-5">
        <h2 className="mb-4 font-semibold">Monthly revenue</h2>
        <div className="h-72">
          <ResponsiveContainer>
            <AreaChart data={data?.revenueTrend || []}>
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
        <h2 className="mb-3 font-semibold">Recent invoices</h2>
        <DataTable data={data?.recentInvoices || []} columns={[
          { accessorKey: 'invoice_no', header: 'Invoice' },
          { accessorKey: 'company_name', header: 'Customer' },
          { accessorKey: 'invoice_date', header: 'Date', cell: info => date(info.getValue()) },
          { accessorKey: 'grand_total', header: 'Total', cell: info => money(info.getValue()) },
          { accessorKey: 'status', header: 'Status', cell: info => <StatusBadge status={info.getValue()} /> }
        ]} />
      </div>
      <div className="mt-6">
        <h2 className="mb-3 font-semibold">Expiring services</h2>
        <DataTable data={data?.expiringServices || []} columns={[
          { accessorKey: 'title', header: 'Service' },
          { accessorKey: 'company_name', header: 'Client' },
          { accessorKey: 'billing_cycle', header: 'Cycle' },
          { accessorKey: 'next_invoice_date', header: 'Renewal Date', cell: info => date(info.getValue()) },
          { accessorKey: 'amount', header: 'Amount', cell: info => money(info.getValue()) }
        ]} />
      </div>
    </ContentArea>
  );
}
