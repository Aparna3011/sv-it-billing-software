import Dashboard from '../pages/Dashboard/Dashboard';
import AdminPanel from '../pages/Admin/AdminPanel';
import CompanyInfo from '../pages/Company/CompanyInfo';
import CustomerList from '../pages/Customers/CustomerList';
import CustomerLedger from '../pages/Customers/CustomerLedger';
import ServiceList from '../pages/Services/ServiceList';
import GSTRates from '../pages/GSTRates/GSTRates';
import QuotationList from '../pages/Quotations/QuotationList';
import QuotationForm from '../pages/Quotations/QuotationForm';
import QuotationDetail from '../pages/Quotations/QuotationDetail';
import InvoiceList from '../pages/Invoices/InvoiceList';
import InvoiceForm from '../pages/Invoices/InvoiceForm';
import InvoiceDetail from '../pages/Invoices/InvoiceDetail';
import PaymentList from '../pages/Payments/PaymentList';
import PaymentForm from '../pages/Payments/PaymentForm';
import RecurringList from '../pages/Recurring/RecurringList';
import ProjectList from '../pages/Projects/ProjectList';
import ExpenseList from '../pages/Expenses/ExpenseList';
import PurchaseList from '../pages/Purchases/PurchaseList';
import Reports from '../pages/Reports/Reports';
import GSTReport from '../pages/Reports/GSTReport';
import RevenueReport from '../pages/Reports/RevenueReport';
import OutstandingReport from '../pages/Reports/OutstandingReport';
import CustomerLedgerReport from '../pages/Reports/CustomerLedgerReport';
import PaymentReport from '../pages/Reports/PaymentReport';
import ExpenseReport from '../pages/Reports/ExpenseReport';
import ServiceIncomeReport from '../pages/Reports/ServiceIncomeReport';
import UserList from '../pages/Users/UserList';
import Settings from '../pages/Settings/Settings';
import BackupRestore from '../pages/Settings/BackupRestore';
import Numbering from '../pages/Settings/Numbering';
import Preferences from '../pages/Settings/Preferences';
import ActivityLog from '../pages/ActivityLog/ActivityLog';

export default [
  { path: '/', element: Dashboard },
  { path: 'admin', element: AdminPanel },
  { path: 'company', element: CompanyInfo },
  { path: 'customers', element: CustomerList },
  { path: 'customers/:id/ledger', element: CustomerLedger },
  { path: 'services', element: ServiceList },
  { path: 'gst-rates', element: GSTRates },
  { path: 'quotations', element: QuotationList },
  { path: 'quotations/new', element: QuotationForm },
  { path: 'quotations/:id', element: QuotationDetail },
  { path: 'invoices', element: InvoiceList },
  { path: 'invoices/new', element: InvoiceForm },
  { path: 'invoices/:id', element: InvoiceDetail },
  { path: 'payments', element: PaymentList },
  { path: 'payments/new', element: PaymentForm },
  { path: 'projects', element: ProjectList },
  { path: 'recurring', element: RecurringList },
  { path: 'expenses', element: ExpenseList },
  { path: 'purchases', element: PurchaseList },
  { path: 'reports', element: Reports },
  { path: 'reports/gst', element: GSTReport },
  { path: 'reports/revenue', element: RevenueReport },
  { path: 'reports/outstanding', element: OutstandingReport },
  { path: 'reports/customer-ledger', element: CustomerLedgerReport },
  { path: 'reports/payments', element: PaymentReport },
  { path: 'reports/expenses', element: ExpenseReport },
  { path: 'reports/service-income', element: ServiceIncomeReport },
  { path: 'users', element: UserList },
  { path: 'settings', element: Settings },
  { path: 'settings/backup', element: BackupRestore },
  { path: 'settings/numbering', element: Numbering },
  { path: 'settings/preferences', element: Preferences },
  { path: 'activity-log', element: ActivityLog }
];
