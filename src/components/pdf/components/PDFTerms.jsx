import { Text, View } from '@react-pdf/renderer';
import { pdfStyles } from '../pdfStyles';

export default function PDFTerms() {
  return <View style={pdfStyles.section}><Text>Terms: Payment due as per invoice due date. Services are billed as software and digital services.</Text></View>;
}
