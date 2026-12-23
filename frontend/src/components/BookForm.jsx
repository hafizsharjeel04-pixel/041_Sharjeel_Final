import { useState } from 'react';
import Modal from './Modal.jsx';
import Field from './Field.jsx';
import { GENRES } from '../constants.js';
import { createBook, updateBook } from '../api.js';

function validate(f) {
  const e = {};
  if (!f.title.trim()) e.title = 'Title is required';
  if (!f.author.trim()) e.author = 'Author is required';
  if (!GENRES.includes(f.genre)) e.genre = 'Please choose a genre';
  const year = String(f.publishedYear).trim();
  const max = new Date().getFullYear();
  if (!/^\d+$/.test(year)) e.publishedYear = 'Enter a whole number year';
  else if (Number(year) < 1000 || Number(year) > max) {
    e.publishedYear = `Year must be between 1000 and ${max}`;
  }
  return e;
}

// Add (no `book`) and edit (with `book`) in one form.
export default function BookForm({ book, onSaved, onClose }) {
  const editing = Boolean(book);
  const [form, setForm] = useState({
    title: book?.title ?? '',
    author: book?.author ?? '',
    genre: book?.genre ?? '',
    publishedYear: book?.publishedYear ?? '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    setServerError('');
    if (Object.keys(errs).length) return; // block submit
    setBusy(true);
    try {
      const payload = { ...form, publishedYear: Number(form.publishedYear) };
      const saved = editing ? await updateBook(book._id, payload) : await createBook(payload);
      onSaved(saved, editing ? 'Book updated' : 'Book added');
    } catch (err) {
      setServerError(err.message);
      setBusy(false);
    }
  }

  return (
    <Modal title={editing ? 'Edit book' : 'Add book'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <Field label="Title" error={errors.title}>
          <input className="input" value={form.title} onChange={set('title')} />
        </Field>
        <Field label="Author" error={errors.author}>
          <input className="input" value={form.author} onChange={set('author')} />
        </Field>
        <Field label="Genre" error={errors.genre}>
          <select className="input" value={form.genre} onChange={set('genre')}>
            <option value="">Select genre</option>
            {GENRES.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </Field>
        <Field label="Published year" error={errors.publishedYear}>
          <input
            className="input"
            inputMode="numeric"
            value={form.publishedYear}
            onChange={set('publishedYear')}
          />
        </Field>
        {serverError && <p className="form-error">{serverError}</p>}
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving...' : editing ? 'Save changes' : 'Add book'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
