const fs = require('fs');
const path = require('path');
const { getExportsDir } = require('../utils/appPaths');
const { ok } = require('./helpers');

module.exports = (ipcMain, _getWindow, shell) => {
  ipcMain.handle('pdf:exportInvoice', ok(({ invoiceNo, html }) => {
    const file = path.join(getExportsDir(), `${invoiceNo || 'invoice'}.html`);
    fs.writeFileSync(file, html || '<h1>SV IT Hub Billing Export</h1>', 'utf8');
    shell.openPath(file);
    return file;
  }));
};
