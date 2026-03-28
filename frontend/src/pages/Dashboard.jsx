import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { classifyEmails } from '../api/mailsort';
import EmailList from '../components/EmailList';
import EmailPreview from '../components/EmailPreview';
import Sidebar from '../components/Sidebar';
import './Dashboard.css';

const CATEGORIES = [
  { key: 'on_campus',       label: 'On-Campus',       color: 'green' },
  { key: 'off_campus',      label: 'Off-Campus',       color: 'blue'  },
  { key: 'held_for_review', label: 'Held For Review',  color: 'amber' },
  { key: 'spam',            label: 'Spam',             color: 'gray'  },
];

export default function Dashboard() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [sessionId, setSessionId] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('on_campus');
  const [selectedEmail, setSelectedEmail] = useState(null);

  // ── Grab sessionId from URL or localStorage ──────────────────────────────
  useEffect(() => {
    const urlId = searchParams.get('sessionId');
    if (urlId) {
      localStorage.setItem('sessionId', urlId);
      // Clean the URL
      navigate('/dashboard', { replace: true });
      setSessionId(urlId);
    } else {
      const stored = localStorage.getItem('sessionId');
      if (stored) setSessionId(stored);
      else navigate('/', { replace: true });
    }
  }, []);

  // ── Fetch emails ─────────────────────────────────────────────────────────
  const fetchEmails = useCallback(async (sid) => {
    setLoading(true);
    setError(null);
    setSelectedEmail(null);
    try {
      const result = await classifyEmails(sid, 50);
      setData(result);
    } catch (err) {
      if (err.message.includes('expired') || err.message.includes('Invalid')) {
        localStorage.removeItem('sessionId');
        navigate('/', { replace: true });
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (sessionId) fetchEmails(sessionId);
  }, [sessionId]);

  // ── Sign out ─────────────────────────────────────────────────────────────
  const handleSignOut = () => {
    localStorage.removeItem('sessionId');
    navigate('/', { replace: true });
  };

  const activeEmails = data ? (data[activeCategory] || []) : [];
  const activeCat = CATEGORIES.find(c => c.key === activeCategory);

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <Sidebar
        summary={data?.summary}
        categories={CATEGORIES}
        activeCategory={activeCategory}
        onSelectCategory={(key) => { setActiveCategory(key); setSelectedEmail(null); }}
        onSignOut={handleSignOut}
      />

      {/* Main */}
      <main className="dashboard-main">
        {/* Top bar */}
        <div className="dashboard-header">
          <div>
            <h1 className="dashboard-greeting">Good morning, Aditya.</h1>
            {data && (
              <p className="dashboard-meta">
                {data.total} emails classified
              </p>
            )}
          </div>
          <button
            className="btn-primary"
            onClick={() => fetchEmails(sessionId)}
            disabled={loading}
          >
            {loading ? '⟳ Loading…' : '↺ Refresh'}
          </button>
        </div>

        {/* Stat Cards */}
        {data && (
          <div className="stat-cards">
            {CATEGORIES.map(cat => (
              <button
                key={cat.key}
                className={`stat-card stat-card--${cat.color} ${activeCategory === cat.key ? 'active' : ''}`}
                onClick={() => { setActiveCategory(cat.key); setSelectedEmail(null); }}
              >
                <span className="stat-number">{String(data.summary[cat.key]).padStart(2, '0')}</span>
                <span className="stat-label">{cat.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="dashboard-error">
            ⚠ {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="dashboard-loading">
            <div className="spinner" />
            <p>Fetching and classifying your emails…</p>
          </div>
        )}

        {/* Email List */}
        {!loading && data && (
          <EmailList
            emails={activeEmails}
            category={activeCat}
            selectedId={selectedEmail?.id}
            onSelect={setSelectedEmail}
          />
        )}
      </main>

      {/* Preview Panel */}
      <aside className="dashboard-preview">
        <EmailPreview email={selectedEmail} category={activeCat} />
      </aside>
    </div>
  );
}
