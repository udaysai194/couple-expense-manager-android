import { useState, useEffect, useCallback } from 'react';
import { useApp } from './AppContext.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ExpenseLog from './pages/ExpenseLog.jsx';
import Categories from './pages/Categories.jsx';
import Recurring from './pages/Recurring.jsx';
import Stats from './pages/Stats.jsx';
import Settings from './pages/Settings.jsx';
import Todo     from './pages/Todo.jsx';
import AddEntryModal from './modals/AddEntryModal.jsx';
import CategoryModal from './modals/CategoryModal.jsx';
import RecurringModal from './modals/RecurringModal.jsx';

const VIEWS = [
  { id: 'dashboard',  label: 'Home',    icon: '🏠' },
  { id: 'log',        label: 'Log',     icon: '📋' },
  { id: 'categories', label: 'Buckets', icon: '🗂️' },
  { id: 'recurring',  label: 'Repeat',  icon: '🔁' },
  { id: 'stats',      label: 'Stats',   icon: '📊' },
  { id: 'todo',       label: 'To-Do',   icon: '📝' },
];

// ── Toast singleton ──────────────────────────────────────────────────────────
let _toastTimer;
export function showToast(msg) {
  const el = document.getElementById('app-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

export default function App() {
  const { settings, loading, error } = useApp();

  // ── All hooks declared unconditionally before any early returns ──────────
  const [view,      setView]    = useState('dashboard');
  const [logFilter, setLogFilter] = useState({ person: '', categoryId: '', from: '', to: '' });
  const [logKey,    setLogKey]    = useState(0);

  // ── Modal state ──────────────────────────────────────────────────────────
  const [addModal, setAddModal] = useState({ open: false, editEntry: null, defaultType: 'expense' });
  const [catModal, setCatModal]  = useState({ open: false, editCat: null, catType: 'expense' });
  const [recModal, setRecModal]  = useState({ open: false, editRec: null });

  const openAdd = useCallback((opts = {}) => setAddModal({ open: true, editEntry: null, defaultType: 'expense', ...opts }), []);
  const closeAdd = useCallback(() => setAddModal(m => ({ ...m, open: false, editEntry: null })), []);

  const openCat = useCallback((opts = {}) => setCatModal({ open: true, editCat: null, catType: 'expense', ...opts }), []);
  const closeCat = useCallback(() => setCatModal(m => ({ ...m, open: false, editCat: null })), []);

  const openRec = useCallback((opts = {}) => setRecModal({ open: true, editRec: null, ...opts }), []);
  const closeRec = useCallback(() => setRecModal(m => ({ ...m, open: false, editRec: null })), []);

  // Navigate to Log with optional filters: { person, categoryId, from, to }
  const goToLog = useCallback(({ person = '', categoryId = '', from = '', to = '' } = {}) => {
    setLogFilter({ person: person ? String(person) : '', categoryId, from, to });
    setLogKey(k => k + 1);
    setView('log');
  }, []);

  // ── Apply CSS vars for partner colors ────────────────────────────────────
  useEffect(() => {
    document.documentElement.style.setProperty('--p1', settings.p1.color);
    document.documentElement.style.setProperty('--p2', settings.p2.color);
    document.documentElement.style.setProperty('--p1-light', hexToLight(settings.p1.color));
    document.documentElement.style.setProperty('--p2-light', hexToLight(settings.p2.color));
  }, [settings.p1.color, settings.p2.color]);

  // ── Early returns after all hooks ────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: '16px', color: 'var(--muted)' }}>
        <div style={{ fontSize: '2.5rem' }}>💑</div>
        <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent)' }}>Couple Expense Manager</div>
        <div style={{ fontSize: '0.85rem' }}>Connecting to MongoDB…</div>
        <div style={{ width: '40px', height: '40px', border: '4px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', gap: '12px', padding: '24px', textAlign: 'center' }}>
        <div style={{ fontSize: '2.5rem' }}>⚠️</div>
        <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--danger)' }}>Could not connect to server</div>
        <div style={{ fontSize: '0.82rem', color: 'var(--muted)', maxWidth: '320px' }}>{error}</div>
        <div style={{ background: '#f8f5ff', borderRadius: '10px', padding: '12px 16px', fontSize: '0.8rem', color: 'var(--text)', maxWidth: '340px', textAlign: 'left' }}>
          <strong>Make sure the API server is running:</strong><br />
          <code style={{ background: '#e5e7eb', padding: '2px 6px', borderRadius: '4px' }}>npm run dev</code>
        </div>
        <button className="btn btn-primary btn-sm" style={{ marginTop: '8px' }} onClick={() => window.location.reload()}>
          🔄 Retry
        </button>
      </div>
    );
  }

  const now = new Date();
  const monthLabel = now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-top">
          <div>
            <div className="header-title">💑 Our Expenses</div>
            <div className="header-subtitle">{monthLabel}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div className="partner-pills">
              <div className="pill">
                <div className="pill-avatar" style={{ background: settings.p1.color }}>{settings.p1.emoji}</div>
                {settings.p1.name}
              </div>
              <div className="pill">
                <div className="pill-avatar" style={{ background: settings.p2.color }}>{settings.p2.emoji}</div>
                {settings.p2.name}
              </div>
            </div>
            <button
              onClick={() => setView('settings')}
              style={{
                background: view === 'settings' ? 'var(--accent)' : 'var(--bg)',
                border: '1.5px solid var(--border)',
                borderRadius: '10px', padding: '6px 9px',
                fontSize: '1.1rem', cursor: 'pointer', lineHeight: 1,
                color: view === 'settings' ? '#fff' : 'var(--text)',
              }}
              title="Settings"
            >⚙️</button>
          </div>
        </div>
        <nav className="nav">
          {VIEWS.map(v => (
            <button
              key={v.id}
              className={`nav-btn ${view === v.id ? 'active' : ''}`}
              onClick={() => setView(v.id)}
            >
              <span className="nav-icon">{v.icon}</span>
              <span>{v.label}</span>
            </button>
          ))}
        </nav>
      </header>

      {/* ── Page content ── */}
      <main className="content">
        {view === 'dashboard'  && <Dashboard openAdd={openAdd} goToLog={goToLog} />}
        {view === 'log'        && <ExpenseLog key={logKey} openAdd={openAdd} initialPerson={logFilter.person} initialCat={logFilter.categoryId} initialFrom={logFilter.from} initialTo={logFilter.to} />}
        {view === 'categories' && <Categories openCat={openCat} />}
        {view === 'recurring'  && <Recurring openRec={openRec} />}
        {view === 'stats'      && <Stats goToLog={goToLog} />}
        {view === 'todo'       && <Todo />}
        {view === 'settings'   && <Settings />}
      </main>

      {/* ── FAB ── */}
      <button className="fab" onClick={() => openAdd()}>
        ＋ Add Entry
      </button>

      {/* ── Toast ── */}
      <div className="toast" id="app-toast" />

      {/* ── Modals ── */}
      {addModal.open && (
        <AddEntryModal
          editEntry={addModal.editEntry}
          defaultType={addModal.defaultType}
          onClose={closeAdd}
        />
      )}
      {catModal.open && (
        <CategoryModal
          editCat={catModal.editCat}
          catType={catModal.catType}
          onClose={closeCat}
        />
      )}
      {recModal.open && (
        <RecurringModal
          editRec={recModal.editRec}
          onClose={closeRec}
        />
      )}
    </div>
  );
}

// Convert hex to a very light tint (for partner light variants)
function hexToLight(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},0.12)`;
}
