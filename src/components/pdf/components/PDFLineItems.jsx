import { Text, View } from '@react-pdf/renderer';
import { pdfStyles } from '../pdfStyles';

export default function PDFLineItems({ items = [] }) {
  return (
    <View style={pdfStyles.table}>
      <View style={pdfStyles.row}><Text style={pdfStyles.cell}>Service</Text><Text style={pdfStyles.cell}>Qty</Text><Text style={pdfStyles.cell}>Rate</Text><Text style={pdfStyles.cell}>Amount</Text></View>
      {items.map((item, index) => <View style={pdfStyles.row} key={index}><Text style={pdfStyles.cell}>{item.name}</Text><Text style={pdfStyles.cell}>{item.qty}</Text><Text style={pdfStyles.cell}>{item.rate}</Text><Text style={pdfStyles.cell}>{item.line_total}</Text></View>)}
    </View>
  );
}
