const registerAuth = require('./auth.ipc');
const registerCompany = require('./company.ipc');
const registerCustomers = require('./customers.ipc');
const registerServices = require('./services.ipc');
const registerGst = require('./gst.ipc');
const registerQuotations = require('./quotations.ipc');
const registerInvoices = require('./invoices.ipc');
const registerPayments = require('./payments.ipc');
const registerRecurring = require('./recurring.ipc');
const registerProjects = require('./projects.ipc');
const registerExpenses = require('./expenses.ipc');
const registerPurchases = require('./purchases.ipc');
const registerReports = require('./reports.ipc');
const registerDashboard = require('./dashboard.ipc');
const registerSettings = require('./settings.ipc');
const registerUsers = require('./users.ipc');
const registerBackup = require('./backup.ipc');
const registerPdf = require('./pdf.ipc');
const registerActivityLog = require('./activitylog.ipc');

function registerIpcHandlers(ipcMain, getWindow, shell) {
  ipcMain.handle('window:minimize', () => getWindow()?.minimize());
  ipcMain.handle('window:maximize', () => {
    const win = getWindow();
    if (win?.isMaximized()) win.unmaximize();
    else win?.maximize();
  });
  ipcMain.handle('window:close', () => getWindow()?.close());
  [
    registerAuth, registerCompany, registerCustomers, registerServices, registerGst,
    registerQuotations, registerInvoices, registerPayments, registerRecurring,
    registerProjects,
    registerExpenses, registerPurchases, registerReports, registerDashboard,
    registerSettings, registerUsers, registerBackup, registerPdf, registerActivityLog
  ].forEach(register => register(ipcMain, getWindow, shell));
}

module.exports = { registerIpcHandlers };
