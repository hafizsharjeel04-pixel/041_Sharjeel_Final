import { GENRES } from '../constants.js';

export default function SearchFilter({ search, onSearch, genre, onGenre }) {
  return (
    <div className="toolbar">
      <input
        type="search"
        className="input"
        placeholder="Search by title or author"
        aria-label="Search by title or author"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
      />
      <select
        className="input"
        aria-label="Filter by genre"
        value={genre}
        onChange={(e) => onGenre(e.target.value)}
      >
        <option value="All">All genres</option>
        {GENRES.map((g) => (
          <option key={g} value={g}>
            {g}
          </option>
        ))}
      </select>
    </div>
  );
}
