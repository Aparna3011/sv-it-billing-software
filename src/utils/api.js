export async function call(channel, payload = {}) {
  const result = await window.electronAPI.invoke(channel, payload);
  if (result?.error) throw new Error(result.error);
  return result?.data;
}

export const modules = {
  dashboard: payload => call('dashboard:metrics', payload),
  login: payload => call('auth:login', payload),
  company: {
    get: () => call('company:get'),
    update: payload => call('company:update', payload)
  },
  customers: crud('customers'),
  services: crud('services'),
  quotations: {
    ...crud('quotations'),
    approve: id => call('quotations:approve', { id }),
    reject: id => call('quotations:reject', { id }),
    convert: id => call('quotations:convert', { id })
  },
  invoices: {
    ...crud('invoices'),
    cancel: (id, role) => call('invoices:cancel', { id, role })
  },
  payments: {
    list: () => call('payments:list'),
    create: payload => call('payments:create', payload)
  },
  recurring: {
    ...crud('recurring'),
    generateDue: () => call('recurring:generateDue')
  },
  projects: crud('projects'),
  expenses: crud('expenses'),
  purchases: crud('purchases'),
  gst: {
    list: () => call('gst:list'),
    create: payload => call('gst:create', payload),
    update: payload => call('gst:update', payload),
    delete: id => call('gst:delete', { id })
  },
  users: {
    list: () => call('users:list'),
    create: payload => call('users:create', payload),
    update: payload => call('users:update', payload),
    delete: id => call('users:delete', { id })
  },
  settings: {
    list: () => call('settings:list'),
    set: payload => call('settings:set', payload)
  },
  backup: {
    list: () => call('backup:list'),
    create: label => call('backup:create', { label }),
    restore: path => call('backup:restore', { path })
  },
  reports: {
    gst: () => call('reports:gst'),
    outstanding: () => call('reports:outstanding'),
    revenue: () => call('reports:revenue'),
    serviceIncome: () => call('reports:serviceIncome')
  },
  activity: {
    list: () => call('activitylog:list')
  },
  pdf: {
    invoice: id => call('pdf:invoice', { id }),
    quotation: id => call('pdf:quotation', { id }),
    paymentReceipt: id => call('pdf:paymentReceipt', { id })
  }
};

function crud(name) {
  return {
    list: () => call(`${name}:list`),
    get: id => call(`${name}:get`, { id }),
    create: payload => call(`${name}:create`, payload),
    update: payload => call(`${name}:update`, payload),
    delete: id => call(`${name}:delete`, { id })
  };
}
