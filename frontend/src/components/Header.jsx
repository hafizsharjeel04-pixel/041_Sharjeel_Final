import { LIBRARY_NAME } from '../constants.js';

export default function Header({ availableCount, loading, children }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div>
          <h1 className="title">{LIBRARY_NAME}</h1>
          <p className="available-count">
            Available books: <strong>{loading ? '…' : availableCount}</strong>
          </p>
        </div>
        <div className="header-actions">{children}</div>
      </div>
    </header>
  );
}
