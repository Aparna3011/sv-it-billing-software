import InvoicePDF from './InvoicePDF';

export default function QuotationPDF({ quotation = {}, company = {} }) {
  return <InvoicePDF invoice={quotation} company={company} title="QUOTATION" />;
}
