import { useMemo } from 'react';
import ReportTable from '../_shared/ReportTable';
import { modules } from '../../utils/api';

export default function Numbering() {
  const load = async () => {
    const allSettings = await modules.settings.list();
    // Filter only numbering-related settings
    return allSettings.filter(s => 
      ['invoice_prefix', 'quotation_prefix', 'payment_prefix', 'po_prefix'].includes(s.key)
    );
  };
  
  return <ReportTable title="Numbering" subtitle="Document prefixes and numbering formats" load={load} columns={[{ key: 'key', label: 'Key' }, { key: 'value', label: 'Value' }]} />;
}
