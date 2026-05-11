import { Document, Page, Text, View } from '@react-pdf/renderer';
import { pdfStyles } from './pdfStyles';
import PDFHeader from './components/PDFHeader';

export default function PaymentReceiptPDF({ payment = {}, company = {} }) {
  return <Document><Page size="A4" style={pdfStyles.page}><PDFHeader title="PAYMENT RECEIPT" company={company} /><View><Text>Receipt: {payment.payment_no}</Text><Text>Amount: {payment.amount}</Text><Text>Mode: {payment.mode}</Text></View></Page></Document>;
}
