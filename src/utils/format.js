import { format } from 'date-fns';

export function money(value) {
  return Number(value || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 });
}

export function date(value) {
  return value ? format(new Date(value), 'dd/MM/yyyy') : '';
}
