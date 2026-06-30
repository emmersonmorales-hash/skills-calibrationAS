type TopbarProps = {
  /**
   * Optional handler for an "Add Location" action. The design export places the
   * primary Add Location button in the page head (owned by the page assembler),
   * so this is provided only as a convenience entry point. When supplied, a
   * compact primary button is rendered in the topbar tools; when omitted, the
   * topbar matches the export exactly (search + tools + avatar).
   */
  onAddLocation?: () => void;
};

/**
 * Topbar shell: search input, run-history + notifications icon buttons, and the
 * account avatar. Presentational — interactivity is delegated via props.
 */
export function Topbar({ onAddLocation }: TopbarProps) {
  return (
    <header className="topbar">
      <div className="search">
        <svg className="search-ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input type="search" placeholder="Search locations, citations, reviews…" aria-label="Search" />
        <kbd>⌘K</kbd>
      </div>
      <div className="top-spacer" />
      <div className="top-tools">
        {onAddLocation ? (
          <button className="btn btn-primary btn-sm" type="button" onClick={onAddLocation}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Location
          </button>
        ) : null}
        <button className="top-tool" type="button" title="Run history" aria-label="Run history">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
            <polyline points="12 7 12 12 15 14" />
          </svg>
        </button>
        <button className="top-tool" type="button" title="Notifications" aria-label="Notifications (3 unread)">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 8a6 6 0 1 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9Z" />
            <path d="M10 21a2 2 0 0 0 4 0" />
          </svg>
          <span className="badge">3</span>
        </button>
      </div>
      <button className="top-avatar" type="button" aria-label="Account menu">ZB</button>
    </header>
  );
}
