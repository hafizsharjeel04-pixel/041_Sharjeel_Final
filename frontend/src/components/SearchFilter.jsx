import { GENRES } from '../constants.js';
import { SearchIcon } from './Icons.jsx';

export default function SearchFilter({ search, onSearch, genre, onGenre, shown, total }) {
  return (
    <div className="toolbar">
      <div className="search-box">
        <SearchIcon className="search-icon" />
        <input
          type="search"
          className="input input-search"
          placeholder="Search by title or author"
          aria-label="Search by title or author"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>
      <select
        className="input input-genre"
        aria-label="Filter by genre"
        value={genre}
        onChange={(e) => onGenre(e.target.value)}
      >
        <option value="All">All genres</option>
        {GENRES.map((g) => (
          <option key={g} value={g}>{g}</option>
        ))}
      </select>
      {total != null && (
        <span className="result-count">Showing {shown} of {total}</span>
      )}
    </div>
  );
}
