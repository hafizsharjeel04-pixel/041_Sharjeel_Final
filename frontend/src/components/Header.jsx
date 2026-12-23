import { LIBRARY_NAME } from '../constants.js';
import { BookIcon } from './Icons.jsx';

// `stats` (admin only): extra chips such as Issued and Late.
export default function Header({ availableCount, loading, stats = [], children }) {
  const val = (v) => (loading ? '…' : v);
  return (
    <header className="header">
      <div className="header-inner">
        <div className="brand">
          <span className="brand-logo"><BookIcon width={26} height={26} /></span>
          <div>
            <h1 className="title">{LIBRARY_NAME}</h1>
            <p className="tagline">Browse, issue and track every book</p>
          </div>
        </div>
        <div className="header-right">
          <div className="chips">
            <div className="chip chip-main">
              <span className="chip-num">{val(availableCount)}</span>
              <span className="chip-label">Available books</span>
            </div>
            {stats.map((s) => (
              <div key={s.label} className={`chip${s.warn && s.value > 0 ? ' chip-warn' : ''}`}>
                <span className="chip-num">{val(s.value)}</span>
                <span className="chip-label">{s.label}</span>
              </div>
            ))}
          </div>
          {children && <div className="header-actions">{children}</div>}
        </div>
      </div>
    </header>
  );
}
