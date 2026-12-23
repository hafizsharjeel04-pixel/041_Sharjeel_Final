import { formatDate } from '../constants.js';

// `admin` is false on the public page: no borrower data and no buttons.
export default function BookCard({ book, admin = false, actions }) {
  const late = admin && !book.isAvailable && book.daysLate > 0;
  return (
    <article className={`card${late ? ' card-late' : ''}`}>
      <div className="card-top">
        <h3 className="card-title">{book.title}</h3>
        <span className={`badge ${book.isAvailable ? 'badge-ok' : 'badge-issued'}`}>
          {book.isAvailable ? 'Available' : 'Issued'}
        </span>
      </div>
      <p className="card-author">by {book.author}</p>
      <p className="card-meta">
        {book.genre} · {book.publishedYear}
      </p>

      {admin && !book.isAvailable && (
        <div className="borrower">
          <p>
            <span className="label">Borrower:</span> {book.borrowerName}
          </p>
          <p>
            <span className="label">Contact:</span> {book.borrowerPhone}
          </p>
          <p>
            <span className="label">Due date:</span> {formatDate(book.dueDate)}
          </p>
          {late && (
            <p className="late-text">
              {book.daysLate} day{book.daysLate === 1 ? '' : 's'} late, fine Rs {book.fine}
            </p>
          )}
        </div>
      )}

      {actions && <div className="card-actions">{actions}</div>}
    </article>
  );
}
