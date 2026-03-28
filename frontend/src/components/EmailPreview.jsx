import './EmailPreview.css';

const COLOR_MAP = { green: '#22c55e', blue: '#3b82f6', amber: '#f59e0b', gray: '#6b7280' };
const LABEL_MAP = {
  on_campus:       'On-Campus',
  off_campus:      'Off-Campus',
  held_for_review: 'Held For Review',
  spam:            'Spam',
};

function extractSenderName(from = '') {
  const match = from.match(/^([^<]+)</);
  return match ? match[1].trim() : from;
}

function extractSenderEmail(from = '') {
  const match = from.match(/<([^>]+)>/);
  return match ? match[1] : from;
}

function getInitials(name = '') {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '?';
}

export default function EmailPreview({ email, category }) {
  if (!email) {
    return (
      <div className="preview-empty">
        <div className="preview-empty-icon">✉</div>
        <p>Select an email to preview</p>
      </div>
    );
  }

  const accentColor = COLOR_MAP[category?.color] || '#6366f1';
  const senderName = extractSenderName(email.from);
  const senderEmail = extractSenderEmail(email.from);

  const handleViewInGmail = () => {
    window.open(`https://mail.google.com/mail/u/0/#inbox/${email.id}`, '_blank');
  };

  return (
    <div className="preview">
      {/* Header */}
      <div className="preview-header">
        <div className="preview-avatar" style={{ background: accentColor }}>
          {getInitials(senderName)}
        </div>
        <div className="preview-sender-info">
          <span className="preview-sender-name">{senderName}</span>
          <span className="preview-sender-email">{senderEmail}</span>
        </div>
        {/* Category badge */}
        <span className="preview-badge" style={{ color: accentColor, background: `${accentColor}18` }}>
          {category?.label}
        </span>
      </div>

      {/* Subject */}
      <h2 className="preview-subject">{email.subject || '(No subject)'}</h2>

      {/* Snippet body */}
      <div className="preview-body">
        <p>{email.snippet}</p>
        <p className="preview-truncated">— Full email content not loaded (read-only mode) —</p>
      </div>

      {/* Actions */}
      <div className="preview-actions">
        <button className="btn-gmail" style={{ background: accentColor }} onClick={handleViewInGmail}>
          ↗ View in Gmail
        </button>
      </div>
    </div>
  );
}
