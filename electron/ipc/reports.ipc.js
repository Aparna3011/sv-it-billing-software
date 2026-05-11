const { ok } = require('./helpers');
const reports = require('../services/report.service');

module.exports = ipcMain => {
  ipcMain.handle('reports:gst', ok(() => reports.gstReport()));
  ipcMain.handle('reports:outstanding', ok(() => reports.outstandingReport()));
  ipcMain.handle('reports:revenue', ok(() => reports.revenueReport()));
  ipcMain.handle('reports:serviceIncome', ok(() => reports.serviceIncomeReport()));
};
