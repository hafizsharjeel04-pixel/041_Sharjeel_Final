import { useCallback, useEffect, useState } from 'react';
import { getBooks } from '../api.js';
import { useBookFilters } from '../hooks.js';
import Header from '../components/Header.jsx';
import SearchFilter from '../components/SearchFilter.jsx';
import BookList from '../components/BookList.jsx';

export default function PublicPage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { search, setSearch, genre, setGenre, visible } = useBookFilters(books);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setBooks(await getBooks({ auth: false }));
    } catch (e) {
      setError(e.message || 'Could not load books. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const availableCount = books.filter((b) => b.isAvailable).length;

  return (
    <>
      <Header availableCount={availableCount} loading={loading} />
      <main className="container">
        <SearchFilter
          search={search}
          onSearch={setSearch}
          genre={genre}
          onGenre={setGenre}
          shown={visible.length}
          total={loading || error ? null : books.length}
        />
        <BookList books={visible} loading={loading} error={error} onRetry={load} />
      </main>
    </>
  );
}
