import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  Filter,
  Pencil,
  Users,
  FilePlus,
  Layers,
  BarChart3,
  SlidersHorizontal
} from 'lucide-react';

import toast from '@utils/notify';
import { modules } from '../../utils/api';

import ContentArea from '../../components/layout/ContentArea';
import PageHeader from '../../components/layout/PageHeader';

const moduleLinks = [
  { label: 'Customers', to: '/customers', icon: Users },
  { label: 'Services', to: '/services', icon: Layers },
  { label: 'GST Rates', to: '/gst-rates', icon: SlidersHorizontal },
  { label: 'Quotations', to: '/quotations', icon: FilePlus },
  { label: 'Invoices', to: '/invoices', icon: BarChart3 },
  { label: 'Recurring', to: '/recurring', icon: FilePlus }
];

export default function AdminPanel() {
  const [activeNav, setActiveNav] = useState('Services');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [gstFilter, setGstFilter] = useState('');
  const [dashboardData, setDashboardData] = useState(null);
  const [services, setServices] = useState([]);
  const [gstRates, setGstRates] = useState([]);

  useEffect(() => {
    Promise.all([modules.dashboard(), modules.services.list(), modules.gst.list()])
      .then(([dashboardResponse, servicesResponse, gstResponse]) => {
        setDashboardData(dashboardResponse);
        setServices(servicesResponse || []);
        setGstRates(gstResponse || []);
      })
      .catch(error => toast.error(error.message));
  }, []);

  const categories = useMemo(
    () => [...new Set(services.map(service => service.category).filter(Boolean))],
    [services]
  );

  const gstOptions = useMemo(
    () => [...new Set(gstRates.map(rate => `${rate.rate}%`))],
    [gstRates]
  );

  const filteredServices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return services.filter(service => {
      const matchesSearch =
        query === '' ||
        service.name?.toLowerCase().includes(query) ||
        service.category?.toLowerCase().includes(query) ||
        service.sac_code?.toString().toLowerCase().includes(query);

      const matchesCategory = categoryFilter === '' || service.category === categoryFilter;
      const matchesGst = gstFilter === '' || `${service.gst_rate}%` === gstFilter;

      return matchesSearch && matchesCategory && matchesGst;
    });
  }, [services, searchQuery, categoryFilter, gstFilter]);

  const clearFilters = () => {
    setSearchQuery('');
    setCategoryFilter('');
    setGstFilter('');
  };

  return (
    <ContentArea>
      <PageHeader
        title="Admin Panel"
        subtitle="Manage customers, services, quotations, GST rates, invoices, and recurring billing from your real data."
      />

      <div className="mt-5 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-4 py-3">
          {moduleLinks.map(link => {
            const Icon = link.icon;
            return (
              <Link
                key={link.label}
                to={link.to}
                onClick={() => setActiveNav(link.label)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition duration-200 ${
                  activeNav === link.label
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon size={16} />
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="flex flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search services"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm outline-none transition focus:border-teal-600 focus:bg-white"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none transition focus:border-teal-600"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={gstFilter}
              onChange={e => setGstFilter(e.target.value)}
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none transition focus:border-teal-600"
            >
              <option value="">GST%</option>
              {gstOptions.map(gst => (
                <option key={gst} value={gst}>
                  {gst}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={clearFilters}
              className="flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
            >
              <Filter size={15} />
              Clear Filters
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/services"
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-teal-600 hover:text-teal-700"
            >
              <Plus size={15} />
              Manage Services
            </Link>

            <Link
              to="/gst-rates"
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-teal-600 hover:text-teal-700"
            >
              <Plus size={15} />
              GST Rates
            </Link>

            <Link
              to="/quotations/new"
              className="flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-teal-800"
            >
              <Plus size={15} />
              Create Quotation
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        <Link
          to="/customers"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-600"
        >
          <div className="text-sm font-medium text-slate-500">Customers</div>
          <div className="mt-3 text-3xl font-semibold text-slate-900">{dashboardData?.customers || 0}</div>
          <p className="mt-3 text-sm text-slate-500">Active customers in your billing database.</p>
        </Link>

        <Link
          to="/services"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-600"
        >
          <div className="text-sm font-medium text-slate-500">Services</div>
          <div className="mt-3 text-3xl font-semibold text-slate-900">{services.length}</div>
          <p className="mt-3 text-sm text-slate-500">Service items available for invoices and quotations.</p>
        </Link>

        <Link
          to="/gst-rates"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-600"
        >
          <div className="text-sm font-medium text-slate-500">GST Rates</div>
          <div className="mt-3 text-3xl font-semibold text-slate-900">{gstRates.length}</div>
          <p className="mt-3 text-sm text-slate-500">Tax slabs currently configured in the system.</p>
        </Link>

        <Link
          to="/invoices"
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-600"
        >
          <div className="text-sm font-medium text-slate-500">Pending Invoices</div>
          <div className="mt-3 text-3xl font-semibold text-slate-900">{dashboardData?.unpaidInvoices || 0}</div>
          <p className="mt-3 text-sm text-slate-500">Invoices with outstanding balances.</p>
        </Link>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Service Catalog</h2>
            <p className="mt-1 text-sm text-slate-500">Browse services backed by the actual database records.</p>
          </div>
          <span className="text-sm font-medium text-slate-500">{filteredServices.length} services</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] divide-y divide-slate-200 text-left">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide">Service</th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide">Category</th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide">SAC</th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide">Billing Type</th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide">Rate</th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide">GST %</th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white text-sm text-slate-700">
              {filteredServices.map(service => (
                <tr key={service.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">{service.name}</td>
                  <td className="px-5 py-4">{service.category || 'General'}</td>
                  <td className="px-5 py-4">{service.sac_code || '-'}</td>
                  <td className="px-5 py-4">{service.billing_type || '-'}</td>
                  <td className="px-5 py-4">₹{service.rate}</td>
                  <td className="px-5 py-4">{service.gst_rate}%</td>
                  <td className="px-5 py-4">
                    <Link
                      to={`/services/${service.id}`}
                      className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
                    >
                      <Pencil size={14} />
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </ContentArea>
  );
}
