import { useState } from 'react';
import Modal from './Modal.jsx';
import Field from './Field.jsx';
import { NAME_RE, PHONE_RE } from '../constants.js';

const TITLES = { issue: 'Issue book', extend: 'Extend loan', borrower: 'Edit borrower' };

// One modal for issue, extend and edit-borrower.
// `onSubmit(values)` must return a promise; throwing shows the message in the modal.
export default function IssueModal({ mode, book, onSubmit, onClose }) {
  const [form, setForm] = useState({
    borrowerName: mode === 'borrower' ? book.borrowerName || '' : '',
    borrowerPhone: mode === 'borrower' ? book.borrowerPhone || '' : '',
    days: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const needsBorrower = mode === 'issue' || mode === 'borrower';
  const needsDays = mode === 'issue' || mode === 'extend';

  function validate() {
    const e = {};
    if (needsBorrower) {
      const name = form.borrowerName.trim();
      if (!name) e.borrowerName = 'Borrower name is required';
      else if (!NAME_RE.test(name)) e.borrowerName = 'Use 2-50 letters and spaces only';
      const phone = form.borrowerPhone.trim();
      if (!phone) e.borrowerPhone = 'Contact number is required';
      else if (!PHONE_RE.test(phone)) e.borrowerPhone = 'Format: 03XXXXXXXXX (11 digits)';
    }
    if (needsDays) {
      const d = String(form.days).trim();
      if (!d) e.days = 'Number of days is required';
      else if (!/^\d+$/.test(d) || Number(d) < 1 || Number(d) > 14) e.days = 'Enter a whole number from 1 to 14';
    }
    return e;
  }

  async function submit(ev) {
    ev.preventDefault();
    const errs = validate();
    setErrors(errs);
    setServerError('');
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await onSubmit({
        ...(needsBorrower && {
          borrowerName: form.borrowerName.trim(),
          borrowerPhone: form.borrowerPhone.trim(),
        }),
        ...(needsDays && { days: Number(form.days) }),
      });
    } catch (err) {
      setServerError(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title={`${TITLES[mode]}: ${book.title}`} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        {needsBorrower && (
          <>
            <Field label="Borrower name" error={errors.borrowerName}>
              <input className="input" value={form.borrowerName} onChange={set('borrowerName')} />
            </Field>
            <Field label="Contact number" error={errors.borrowerPhone}>
              <input
                className="input"
                inputMode="tel"
                placeholder="03001234567"
                value={form.borrowerPhone}
                onChange={set('borrowerPhone')}
              />
            </Field>
          </>
        )}
        {needsDays && (
          <Field
            label={mode === 'extend' ? 'New loan period (days, counted from today)' : 'Number of days (1-14)'}
            error={errors.days}
          >
            <input className="input" inputMode="numeric" value={form.days} onChange={set('days')} />
          </Field>
        )}
        {serverError && <p className="form-error">{serverError}</p>}
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving...' : mode === 'issue' ? 'Issue' : mode === 'extend' ? 'Extend' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
