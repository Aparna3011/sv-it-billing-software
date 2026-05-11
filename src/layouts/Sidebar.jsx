import { NavLink } from 'react-router-dom';
import { Activity, BarChart3, BriefcaseBusiness, Building2, CreditCard, FileText, Home, IndianRupee, LayoutDashboard, RefreshCcw, Settings, Users, WalletCards } from 'lucide-react';

const groups = [
  ['Workspace', [
    ['/', 'Dashboard', Home],
    ['/admin', 'Admin Panel', LayoutDashboard],
    ['/company', 'Company', Building2],
    ['/customers', 'Customers', Users],
    ['/services', 'Services', WalletCards],
    ['/gst-rates', 'GST Rates', IndianRupee]
  ]],
  ['Billing', [
    ['/quotations', 'Quotations', FileText],
    ['/invoices', 'Invoices', FileText],
    ['/projects', 'Projects', BriefcaseBusiness],
    ['/payments', 'Payments', CreditCard],
    ['/recurring', 'Recurring', RefreshCcw]
  ]],
  ['Accounts', [
    ['/expenses', 'Expenses', WalletCards],
    ['/purchases', 'Purchases', WalletCards],
    ['/reports', 'Reports', BarChart3]
  ]],
  ['System', [
    ['/users', 'Users', Users],
    ['/settings', 'Settings', Settings],
    ['/activity-log', 'Activity Log', Activity]
  ]]
];

export default function Sidebar() {
  return (
    <aside className="flex w-72 shrink-0 flex-col bg-slate-950 text-slate-100">
      <div className="border-b border-white/10 px-5 py-5">
        <div className="text-lg font-semibold">SV IT Hub Billing</div>
        <div className="text-xs text-slate-400">Offline GST service management</div>
      </div>
      <nav className="flex-1 overflow-auto px-3 py-4">
        {groups.map(([label, items]) => (
          <div key={label} className="mb-5">
            <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</div>
            <div className="space-y-1">
              {items.map(([to, name, Icon]) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2 text-sm ${isActive ? 'bg-teal-600 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}
                >
                  <Icon size={17} />
                  <span>{name}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
