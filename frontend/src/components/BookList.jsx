import BookCard from './BookCard.jsx';

// Shows Loading..., a friendly error, an empty message, or the cards.
export default function BookList({ books, loading, error, onRetry, admin = false, renderActions }) {
  if (loading) {
    return (
      <p className="status" role="status">
        Loading...
      </p>
    );
  }
  if (error) {
    return (
      <div className="status status-error" role="alert">
        <p>{error}</p>
        {onRetry && (
          <button className="btn" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    );
  }
  if (books.length === 0) return <p className="status">No books found.</p>;
  return (
    <div className="grid">
      {books.map((b) => (
        <BookCard
          key={b._id}
          book={b}
          admin={admin}
          actions={renderActions ? renderActions(b) : null}
        />
      ))}
    </div>
  );
}
