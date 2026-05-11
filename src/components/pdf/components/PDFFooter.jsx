import { Text, View } from '@react-pdf/renderer';
import { pdfStyles } from '../pdfStyles';

export default function PDFFooter() {
  return <View style={pdfStyles.section}><Text style={pdfStyles.right}>Authorised Signatory</Text></View>;
}
