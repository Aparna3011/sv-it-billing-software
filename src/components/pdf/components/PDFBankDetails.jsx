import { Text, View } from '@react-pdf/renderer';
import { pdfStyles } from '../pdfStyles';

export default function PDFBankDetails({ company = {} }) {
  return <View style={pdfStyles.section}><Text>Bank Details</Text><Text>{company.bank_name}</Text><Text>{company.bank_account}</Text><Text>{company.ifsc}</Text><Text>{company.upi_id}</Text></View>;
}
