import './Sidebar.css';

const COLOR_MAP = { green: '#22c55e', blue: '#3b82f6', amber: '#f59e0b', gray: '#6b7280' };

export default function Sidebar({ summary, categories, activeCategory, onSelectCategory, onSignOut }) {
  return (
    <nav className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">✉</div>
        <div>
          <div className="sidebar-app-name">MailSort</div>
          <div className="sidebar-app-sub">Academic Curator</div>
        </div>
      </div>

      {/* Nav */}
      <div className="sidebar-section">
        <button
          className="sidebar-nav-item sidebar-nav-item--overview"
          onClick={() => onSelectCategory('on_campus')}
        >
          <span className="nav-icon">⬡</span>
          Inbox Overview
        </button>

        {categories.map(cat => (
          <button
            key={cat.key}
            className={`sidebar-nav-item ${activeCategory === cat.key ? 'active' : ''}`}
            onClick={() => onSelectCategory(cat.key)}
          >
            <span className="nav-dot" style={{ background: COLOR_MAP[cat.color] }} />
            <span className="nav-label">{cat.label}</span>
            {summary && (
              <span className="nav-badge" style={{ background: `${COLOR_MAP[cat.color]}22`, color: COLOR_MAP[cat.color] }}>
                {summary[cat.key]}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="sidebar-divider" />

      {/* Account Info */}
      <div className="sidebar-section">
        <p className="sidebar-section-label">Connected</p>
        <div className="sidebar-account">
          <div className="account-avatar" style={{ background: 'linear-gradient(135deg,#6366f1,#4f51c8)' }}>A</div>
          <div className="account-info">
            <span className="account-email">adityacodes404@gmail.com</span>
            <span className="account-tag">Primary</span>
          </div>
        </div>
      </div>

      {/* Spacer + Sign out */}
      <div className="sidebar-bottom">
        <button className="sidebar-signout" onClick={onSignOut}>
          ⎋ &nbsp;Sign out
        </button>
      </div>
    </nav>
  );
}
