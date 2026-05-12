import { useMemo } from 'react';
import ReportTable from '../_shared/ReportTable';
import { modules } from '../../utils/api';

export default function Preferences() {
  const load = async () => {
    const allSettings = await modules.settings.list();
    // Filter only preference-related settings (currency, date format, etc.)
    return allSettings.filter(s => 
      ['currency', 'date_format', 'time_format', 'timezone'].includes(s.key)
    );
  };
  
  return <ReportTable title="Preferences" subtitle="Currency, date format, and locale settings" load={load} columns={[{ key: 'key', label: 'Key' }, { key: 'value', label: 'Value' }]} />;
}
