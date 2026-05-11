import { Text, View } from '@react-pdf/renderer';
import { pdfStyles } from '../pdfStyles';

export default function PDFCustomerBlock({ customer = {} }) {
  return <View style={pdfStyles.section}><Text>Bill To</Text><Text>{customer.company_name}</Text><Text>{customer.gstin}</Text><Text>{customer.address}</Text></View>;
}
