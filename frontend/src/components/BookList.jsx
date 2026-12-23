import BookCard from './BookCard.jsx';

// Shows Loading..., a friendly error, an empty message, or the cards.
export default function BookList({ books, loading, error, onRetry, admin = false, renderActions }) {
  if (loading) {
    return (
      <div className="status" role="status">
        <span className="spinner" />
        <p>Loading...</p>
      </div>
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
  if (books.length === 0) return <div className="status">
      <p className="status-big">No books found</p>
      <p>Try a different search or genre.</p>
    </div>;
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
