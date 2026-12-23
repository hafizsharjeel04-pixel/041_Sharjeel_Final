import { useCallback, useEffect, useState } from 'react';
import {
  getBooks, deleteBook, issueBook, extendBook, returnBook, editBorrower,
  getToken, clearToken, setUnauthorizedHandler,
} from '../api.js';
import { LIBRARY_NAME } from '../constants.js';
import { useBookFilters } from '../hooks.js';
import Header from '../components/Header.jsx';
import SearchFilter from '../components/SearchFilter.jsx';
import BookList from '../components/BookList.jsx';
import BookForm from '../components/BookForm.jsx';
import IssueModal from '../components/IssueModal.jsx';
import FineSlip from '../components/FineSlip.jsx';
import LoginForm from '../components/LoginForm.jsx';
import { PlusIcon, LogoutIcon } from '../components/Icons.jsx';

// Slip shown BEFORE the librarian confirms a late extend/return (computed from the card data).
function previewSlip(book, action) {
  return {
    libraryName: LIBRARY_NAME,
    slipDate: new Date(),
    title: book.title,
    borrowerName: book.borrowerName,
    borrowerPhone: book.borrowerPhone,
    issuedAt: book.issuedAt,
    dueDate: book.dueDate,
    daysLate: book.daysLate,
    fine: book.fine,
    action,
  };
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(Boolean(getToken()));

  // A 401 from any API call logs the librarian out (FR-20).
  useEffect(() => {
    setUnauthorizedHandler(() => setAuthed(false));
    return () => setUnauthorizedHandler(null);
  }, []);

  if (!authed) return <LoginForm onLoggedIn={() => setAuthed(true)} />;
  return (
    <Dashboard
      onLogout={() => {
        clearToken();
        setAuthed(false);
      }}
    />
  );
}

function Dashboard({ onLogout }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null); // { type: 'ok' | 'error', text }
  const [modal, setModal] = useState(null);
  const { search, setSearch, genre, setGenre, visible } = useBookFilters(books);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setBooks(await getBooks());
    } catch (e) {
      if (e.status !== 401) setError(e.message || 'Could not load books. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const close = useCallback(() => setModal(null), []);
  const ok = (text) => setNotice({ type: 'ok', text });
  const fail = (text) => setNotice({ type: 'error', text });

  const upsert = (book) =>
    setBooks((list) =>
      list.some((b) => b._id === book._id)
        ? list.map((b) => (b._id === book._id ? book : b))
        : [book, ...list]
    );

  // Extend/return responses carry the book plus `slip` (null unless it was late).
  function applyResult(result) {
    const { slip, ...book } = result;
    upsert(book);
    return slip;
  }

  const availableCount = books.filter((b) => b.isAvailable).length;

  async function handleDelete(book) {
    if (!window.confirm(`Delete "${book.title}"? This cannot be undone.`)) return;
    try {
      await deleteBook(book._id);
      setBooks((list) => list.filter((b) => b._id !== book._id));
      ok('Book deleted');
    } catch (e) {
      if (e.status !== 401) fail(e.message);
    }
  }

  // Return in one click; a late book first shows the fine slip to confirm.
  async function runReturn(book) {
    const slip = applyResult(await returnBook(book._id));
    return slip;
  }
  async function handleReturn(book) {
    if (book.daysLate > 0) {
      setModal({ type: 'slip', book, action: 'Returned', run: () => runReturn(book) });
      return;
    }
    try {
      await runReturn(book);
      ok('Book returned');
    } catch (e) {
      if (e.status !== 401) fail(e.message);
    }
  }

  // Extend modal: late books show the slip before the extension is saved.
  async function handleExtendSubmit(book, { days }) {
    if (book.daysLate > 0) {
      setModal({ type: 'slip', book, action: 'Extended', run: async () => applyResult(await extendBook(book._id, days)) });
      return;
    }
    applyResult(await extendBook(book._id, days));
    ok('Loan extended');
    close();
  }

  const renderActions = (book) => (
    <>
      <button className="btn btn-sm" onClick={() => setModal({ type: 'form', book })}>Edit</button>
      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(book)}>Delete</button>
      {book.isAvailable ? (
        <button className="btn btn-sm btn-primary" onClick={() => setModal({ type: 'issue', book })}>Issue</button>
      ) : (
        <>
          <button className="btn btn-sm" onClick={() => setModal({ type: 'extend', book })}>Extend</button>
          <button className="btn btn-sm" onClick={() => handleReturn(book)}>Return</button>
          <button className="btn btn-sm" onClick={() => setModal({ type: 'borrower', book })}>Edit borrower</button>
        </>
      )}
    </>
  );

  return (
    <>
      <Header
        availableCount={availableCount}
        loading={loading}
        stats={[
          { label: 'Issued', value: books.length - availableCount },
          { label: 'Late', value: books.filter((b) => !b.isAvailable && b.daysLate > 0).length, warn: true },
        ]}
      >
        <button className="btn btn-accent" onClick={() => setModal({ type: 'form' })}><PlusIcon width={16} height={16} /> Add Book</button>
        <button className="btn btn-ghost" onClick={onLogout}><LogoutIcon width={16} height={16} /> Logout</button>
      </Header>
      <main className="container">
        {notice && (
          <div className={`notice notice-${notice.type}`} role="status">
            <span>{notice.text}</span>
            <button className="icon-btn" aria-label="Dismiss" onClick={() => setNotice(null)}>×</button>
          </div>
        )}
        <SearchFilter
          search={search}
          onSearch={setSearch}
          genre={genre}
          onGenre={setGenre}
          shown={visible.length}
          total={loading || error ? null : books.length}
        />
        <BookList
          books={visible}
          loading={loading}
          error={error}
          onRetry={load}
          admin
          renderActions={renderActions}
        />
      </main>

      {modal?.type === 'form' && (
        <BookForm
          book={modal.book}
          onClose={close}
          onSaved={(book, msg) => {
            upsert(book);
            ok(msg);
            close();
          }}
        />
      )}
      {modal?.type === 'issue' && (
        <IssueModal
          mode="issue"
          book={modal.book}
          onClose={close}
          onSubmit={async (v) => {
            upsert(await issueBook(modal.book._id, v));
            ok('Book issued');
            close();
          }}
        />
      )}
      {modal?.type === 'extend' && (
        <IssueModal mode="extend" book={modal.book} onClose={close} onSubmit={(v) => handleExtendSubmit(modal.book, v)} />
      )}
      {modal?.type === 'borrower' && (
        <IssueModal
          mode="borrower"
          book={modal.book}
          onClose={close}
          onSubmit={async (v) => {
            upsert(await editBorrower(modal.book._id, v));
            ok('Borrower updated');
            close();
          }}
        />
      )}
      {modal?.type === 'slip' && (
        <SlipStep
          modal={modal}
          onClose={close}
          onDone={(action) => ok(action === 'Extended' ? 'Loan extended' : 'Book returned')}
        />
      )}
    </>
  );
}

// Two steps: preview slip + confirm, then the saved slip from the server (printable).
function SlipStep({ modal, onClose, onDone }) {
  const [saved, setSaved] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (saved) return <FineSlip slip={saved} onClose={onClose} />;

  async function confirm() {
    setBusy(true);
    setError('');
    try {
      const slip = await modal.run();
      onDone(modal.action);
      if (slip) setSaved(slip);
      else onClose();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <FineSlip
      slip={previewSlip(modal.book, modal.action)}
      confirmLabel={`Fine collected: confirm ${modal.action === 'Extended' ? 'extend' : 'return'}`}
      onConfirm={confirm}
      busy={busy}
      error={error}
      onClose={onClose}
    />
  );
}
