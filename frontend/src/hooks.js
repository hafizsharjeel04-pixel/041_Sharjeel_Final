import { useMemo, useState } from 'react';

// Search by title/author (as the user types) + genre filter.
export function useBookFilters(books) {
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('All');
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return books.filter(
      (b) =>
        (genre === 'All' || b.genre === genre) &&
        (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
    );
  }, [books, search, genre]);
  return { search, setSearch, genre, setGenre, visible };
}
