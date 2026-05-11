import { Document, Page } from '@react-pdf/renderer';
import { pdfStyles } from './pdfStyles';
import PDFHeader from './components/PDFHeader';
import PDFCustomerBlock from './components/PDFCustomerBlock';
import PDFLineItems from './components/PDFLineItems';
import PDFTaxBreakdown from './components/PDFTaxBreakdown';
import PDFBankDetails from './components/PDFBankDetails';
import PDFTerms from './components/PDFTerms';
import PDFFooter from './components/PDFFooter';

export default function InvoicePDF({ invoice = {}, company = {}, title = 'TAX INVOICE' }) {
  return <Document><Page size="A4" style={pdfStyles.page}><PDFHeader title={title} company={company} /><PDFCustomerBlock customer={invoice} /><PDFLineItems items={invoice.items} /><PDFTaxBreakdown document={invoice} /><PDFBankDetails company={company} /><PDFTerms /><PDFFooter /></Page></Document>;
}
