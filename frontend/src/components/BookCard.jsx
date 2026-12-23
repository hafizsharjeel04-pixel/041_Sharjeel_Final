import { formatDate } from '../constants.js';
import { UserIcon, PhoneIcon, CalendarIcon, AlertIcon } from './Icons.jsx';

// `admin` is false on the public page: no borrower data and no buttons.
export default function BookCard({ book, admin = false, actions }) {
  const late = admin && !book.isAvailable && book.daysLate > 0;
  return (
    <article className={`card genre-${book.genre.toLowerCase()}${late ? ' card-late' : ''}`}>
      <div className="card-head">
        <div className="cover" aria-hidden="true">{book.title.charAt(0).toUpperCase()}</div>
        <div className="card-info">
          <h3 className="card-title">{book.title}</h3>
          <p className="card-author">by {book.author}</p>
        </div>
        <span className={`badge ${book.isAvailable ? 'badge-ok' : 'badge-issued'}`}>
          {book.isAvailable ? 'Available' : 'Issued'}
        </span>
      </div>

      <div className="tags">
        <span className="tag tag-genre">{book.genre}</span>
        <span className="tag">{book.publishedYear}</span>
      </div>

      {admin && !book.isAvailable && (
        <div className="borrower">
          <p><UserIcon width={15} height={15} /> <span>{book.borrowerName}</span></p>
          <p><PhoneIcon width={15} height={15} /> <span>{book.borrowerPhone}</span></p>
          <p><CalendarIcon width={15} height={15} /> <span>Due {formatDate(book.dueDate)}</span></p>
          {late && (
            <p className="late-text">
              <AlertIcon width={15} height={15} />
              <span>{book.daysLate} day{book.daysLate === 1 ? '' : 's'} late, fine Rs {book.fine}</span>
            </p>
          )}
        </div>
      )}

      {actions && <div className="card-actions">{actions}</div>}
    </article>
  );
}
