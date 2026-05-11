import { Text, View } from '@react-pdf/renderer';
import { pdfStyles } from '../pdfStyles';

export default function PDFHeader({ title, company = {} }) {
  return (
    <View style={pdfStyles.header}>
      <View>
        <Text style={pdfStyles.title}>{title}</Text>
        <Text style={pdfStyles.muted}>SV IT Hub Billing</Text>
      </View>
      <View style={pdfStyles.right}>
        <Text>{company.name || 'SV IT Hub'}</Text>
        <Text>{company.gstin || ''}</Text>
        <Text>{company.email || ''}</Text>
      </View>
    </View>
  );
}
