import { StyleSheet } from '@react-pdf/renderer';

export const pdfStyles = StyleSheet.create({
  page: { padding: 32, fontSize: 10, color: '#111827' },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18 },
  title: { fontSize: 18, fontWeight: 700 },
  section: { marginBottom: 12 },
  table: { width: '100%', borderWidth: 1, borderColor: '#d1d5db' },
  row: { flexDirection: 'row', borderBottomWidth: 1, borderColor: '#e5e7eb' },
  cell: { padding: 6, flex: 1 },
  right: { textAlign: 'right' },
  muted: { color: '#64748b' }
});
