import PaymentForm from '../../pages/Payments/PaymentForm';
import Modal from './Modal';

export default function PaymentModal({ open, onClose, invoiceId }) {
  return <Modal open={open} title="Record payment" onClose={onClose}><PaymentForm invoiceId={invoiceId} compact onSaved={onClose} /></Modal>;
}
