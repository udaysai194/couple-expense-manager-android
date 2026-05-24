import { useState, useMemo } from 'react';
import { useApp } from '../AppContext.jsx';
import { showToast } from '../App.jsx';

const TABS = ['all', 'expenses', 'credits'];

export default function ExpenseLog({ openAdd, initialPerson = '', initialCat = '', initialFrom = '', initialTo = '' }) {
  const { expenses, credits, expCats, incCats, settings, fmt, deleteExpense, deleteCredit } = useApp();
  const hasFilter = initialPerson || initialCat || initialFrom;
  const [tab, setTab] = useState(hasFilter ? 'expenses' : 'all');
  const [filterFrom,   setFilterFrom]   = useState(initialFrom);
  const [filterTo,     setFilterTo]     = useState(initialTo);
  const [filterPerson, setFilterPerson] = useState(initialPerson);
  const [filterCat,    setFilterCat]    = useState(initialCat);
  const [filterNote,   setFilterNote]   = useState('');

  const allEntries = useMemo(() => {
    const exps = expenses.map(e => ({ ...e, kind: 'expense' }));
    const crds = credits.map(c => ({ ...c, kind: 'credit' }));
    return [...exps, ...crds];
  }, [expenses, credits]);

  const filtered = useMemo(() => {
    let items = tab === 'expenses' ? allEntries.filter(e => e.kind === 'expense')
              : tab === 'credits'  ? allEntries.filter(e => e.kind === 'credit')
              : allEntries;

    if (filterFrom)   items = items.filter(e => e.date >= filterFrom);
    if (filterTo)     items = items.filter(e => e.date <= filterTo);
    if (filterPerson) items = items.filter(e => String(e.person) === filterPerson);
    if (filterCat)    items = items.filter(e => e.categoryId === filterCat);
    if (filterNote)   items = items.filter(e => (e.note || '').toLowerCase().includes(filterNote.toLowerCase()));

    return items.sort((a, b) => new Date(b.date) - new Date(a.date) || b.createdAt - a.createdAt);
  }, [allEntries, tab, filterFrom, filterTo, filterPerson, filterCat, filterNote]);

  const totalAmt = useMemo(() => filtered.reduce((s, e) => s + e.amount, 0), [filtered]);
  const totalExp = useMemo(() => filtered.filter(e => e.kind === 'expense').reduce((s, e) => s + e.amount, 0), [filtered]);
  const totalCrd = useMemo(() => filtered.filter(e => e.kind === 'credit').reduce((s, e) => s + e.amount, 0), [filtered]);

  const clearFilters = () => {
    setFilterFrom(''); setFilterTo('');
    setFilterPerson(''); setFilterCat(''); setFilterNote('');
  };

  const handleDelete = (entry) => {
    if (!confirm('Delete this entry?')) return;
    if (entry.kind === 'expense') deleteExpense(entry.id);
    else deleteCredit(entry.id);
    showToast('Entry deleted');
  };

  const handleEdit = (entry) => {
    openAdd({ editEntry: entry, defaultType: entry.kind });
  };

  const catOptions = tab === 'credits' ? incCats : tab === 'expenses' ? expCats : [...expCats, ...incCats];

  return (
    <>
      {/* Tab switcher */}
      <div className="log-tabs">
        <button className={`log-tab ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>All</button>
        <button className={`log-tab ${tab === 'expenses' ? 'active' : ''}`} onClick={() => setTab('expenses')}>💸 Expenses</button>
        <button className={`log-tab ${tab === 'credits' ? 'active' : ''}`} onClick={() => setTab('credits')}>💰 Credits</button>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="card-title">🔍 Filters</div>
        <div className="filter-grid">
          <div>
            <label className="form-label">From</label>
            <input type="date" value={filterFrom} onChange={e => setFilterFrom(e.target.value)} />
          </div>
          <div>
            <label className="form-label">To</label>
            <input type="date" value={filterTo} onChange={e => setFilterTo(e.target.value)} />
          </div>
        </div>
        <div className="filter-grid three">
          <div>
            <label className="form-label">Person</label>
            <select value={filterPerson} onChange={e => setFilterPerson(e.target.value)}>
              <option value="">All</option>
              <option value="1">{settings.p1.name}</option>
              <option value="2">{settings.p2.name}</option>
            </select>
          </div>
          <div>
            <label className="form-label">Bucket</label>
            <select value={filterCat} onChange={e => setFilterCat(e.target.value)}>
              <option value="">All</option>
              {catOptions.map(c => (
                <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Note</label>
            <input type="text" placeholder="Search…" value={filterNote} onChange={e => setFilterNote(e.target.value)} />
          </div>
        </div>
        {(filterFrom || filterTo || filterPerson || filterCat || filterNote) && (
          <button className="btn btn-secondary btn-sm mt-8" onClick={clearFilters}>✕ Clear Filters</button>
        )}
      </div>

      {/* Total bar */}
      <div className="total-bar">
        <span>{filtered.length} entr{filtered.length === 1 ? 'y' : 'ies'}</span>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {tab === 'all' && totalCrd > 0 && <span style={{ color: 'var(--success)', fontWeight: 700 }}>+{fmt(totalCrd)}</span>}
          {tab === 'all' && totalExp > 0 && <span style={{ color: 'var(--danger)', fontWeight: 700 }}>-{fmt(totalExp)}</span>}
          {tab !== 'all' && <strong>{fmt(totalAmt)}</strong>}
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="big">🔍</div>
          <p>No entries match your filters.</p>
        </div>
      ) : (
        filtered.map(entry => (
          <EntryRow
            key={entry.id}
            entry={entry}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ))
      )}
    </>
  );
}

function EntryRow({ entry, onEdit, onDelete }) {
  const { expCats, incCats, settings, fmt } = useApp();
  const isExpense = entry.kind === 'expense';
  const cats = isExpense ? expCats : incCats;
  const cat  = cats.find(c => c.id === entry.categoryId) || { emoji: '❓', color: '#ccc', name: 'Unknown' };
  const p    = entry.person === 1 ? settings.p1 : settings.p2;
  const d    = new Date(entry.date + 'T00:00:00');
  const dateStr = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

  return (
    <div className="entry-item" onClick={() => onEdit(entry)}>
      <div className="entry-icon" style={{ background: `${cat.color}20`, color: cat.color }}>
        {cat.emoji}
      </div>
      <div className="entry-info">
        <div className="entry-title">{cat.name}</div>
        <div className="entry-meta">
          <span className={`badge badge-${entry.person === 1 ? 'p1' : 'p2'}`}>{p.emoji} {p.name}</span>
          <span>{dateStr}</span>
          {isExpense && entry.recurringId && <span className="badge badge-recurring">🔁</span>}
          {!isExpense && <span className="badge badge-income">💰 credit</span>}
        </div>
        {entry.note && <div className="entry-note">{entry.note}</div>}
      </div>
      <div className="entry-actions">
        <div className={`entry-amount ${isExpense ? 'expense' : 'income'}`}>
          {isExpense ? '' : '+'}{fmt(entry.amount)}
        </div>
        <button
          className="btn-icon danger"
          onClick={e => { e.stopPropagation(); onDelete(entry); }}
          title="Delete"
        >
          🗑️
        </button>
      </div>
    </div>
  );
}
