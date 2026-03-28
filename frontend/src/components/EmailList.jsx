import './EmailList.css';

const COLOR_MAP = { green: '#22c55e', blue: '#3b82f6', amber: '#f59e0b', gray: '#6b7280' };

function extractSenderName(from = '') {
  const match = from.match(/^([^<]+)</);
  return match ? match[1].trim() : from;
}

function extractSenderEmail(from = '') {
  const match = from.match(/<([^>]+)>/);
  return match ? match[1] : from;
}

export default function EmailList({ emails, category, selectedId, onSelect }) {
  if (!emails || emails.length === 0) {
    return (
      <div className="email-list-empty">
        <p>🎉</p>
        <p>No emails in this category.</p>
      </div>
    );
  }

  const accentColor = COLOR_MAP[category?.color] || '#6366f1';

  return (
    <div className="email-list">
      <div className="email-list-header">
        <span className="email-list-title" style={{ color: accentColor }}>
          {category?.label}
        </span>
        <span className="email-list-count">{emails.length} emails</span>
      </div>

      <div className="email-list-scroll">
        {emails.map(email => (
          <button
            key={email.id}
            className={`email-row ${selectedId === email.id ? 'selected' : ''}`}
            onClick={() => onSelect(email)}
          >
            {/* Color accent bar */}
            <div className="email-row-bar" style={{ background: accentColor }} />

            <div className="email-row-content">
              <div className="email-row-top">
                <span className="email-sender">{extractSenderName(email.from)}</span>
                <span className="email-row-account">
                  {extractSenderEmail(email.from).split('@')[1]}
                </span>
              </div>
              <div className="email-subject">{email.subject || '(No subject)'}</div>
              <div className="email-snippet">{email.snippet}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
