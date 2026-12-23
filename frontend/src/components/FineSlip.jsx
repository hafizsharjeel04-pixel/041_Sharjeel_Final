import Modal from './Modal.jsx';
import { formatDate } from '../constants.js';

// Printable fine slip. With `onConfirm` it is the "collect the cash, then confirm"
// step (rule 5); without it, it is the final slip after the action was saved.
export default function FineSlip({ slip, onConfirm, confirmLabel, busy, error, onClose }) {
  return (
    <Modal title="Fine slip" onClose={onClose}>
      <div className="slip slip-print">
        <h3 className="slip-library">{slip.libraryName}</h3>
        <p className="slip-sub">Fine slip · {formatDate(slip.slipDate)}</p>
        <table className="slip-table">
          <tbody>
            <tr><th>Book</th><td>{slip.title}</td></tr>
            <tr><th>Borrower</th><td>{slip.borrowerName}</td></tr>
            <tr><th>Contact</th><td>{slip.borrowerPhone}</td></tr>
            <tr><th>Issue date</th><td>{formatDate(slip.issuedAt)}</td></tr>
            <tr><th>Due date</th><td>{formatDate(slip.dueDate)}</td></tr>
            <tr><th>Late days</th><td>{slip.daysLate}</td></tr>
            <tr className="slip-fine"><th>Fine</th><td>Rs {slip.fine}</td></tr>
            <tr><th>Action</th><td>{slip.action}</td></tr>
          </tbody>
        </table>
        <p className="slip-note">Fine is paid in cash at the counter.</p>
      </div>
      {error && <p className="form-error">{error}</p>}
      <div className="modal-actions no-print">
        <button className="btn" onClick={() => window.print()}>
          Print
        </button>
        {onConfirm ? (
          <>
            <button className="btn" onClick={onClose} disabled={busy}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={onConfirm} disabled={busy}>
              {busy ? 'Saving...' : confirmLabel}
            </button>
          </>
        ) : (
          <button className="btn btn-primary" onClick={onClose}>
            Done
          </button>
        )}
      </div>
    </Modal>
  );
}
