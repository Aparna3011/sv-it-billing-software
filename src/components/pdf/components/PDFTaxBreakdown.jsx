import { Text, View } from '@react-pdf/renderer';
import { pdfStyles } from '../pdfStyles';

export default function PDFTaxBreakdown({ document = {} }) {
  return <View style={[pdfStyles.section, pdfStyles.right]}><Text>CGST: {document.cgst_total || 0}</Text><Text>SGST: {document.sgst_total || 0}</Text><Text>IGST: {document.igst_total || 0}</Text><Text>Total: {document.grand_total || 0}</Text></View>;
}
