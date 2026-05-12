import { NavLink } from 'react-router-dom';
import { Activity, BarChart3, BriefcaseBusiness, Building2, ChevronLeft, ChevronRight, CreditCard, FileText, Home, IndianRupee, LayoutDashboard, RefreshCcw, Settings, Users, WalletCards } from 'lucide-react';
import { useState } from 'react';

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
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <aside className={`flex shrink-0 flex-col bg-slate-950 text-slate-100 transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-72'}`}>
      <div className="border-b border-white/10 px-5 py-5 flex items-start justify-between gap-3">
        {!isCollapsed && (
          <div>
            <div className="text-lg font-semibold leading-tight">SV IT Hub</div>
            <div className="text-lg font-semibold leading-tight">Billing</div>
            <div className="mt-1 text-xs text-slate-400">Offline GST service management</div>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1 rounded-md hover:bg-white/10 transition-colors"
        >
          {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>
      </div>
      {!isCollapsed && (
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
      )}
    </aside>
  );
}

