import { useApp } from '../AppContext.jsx';

// Returns { from: 'YYYY-MM-01', to: 'YYYY-MM-DD' } for the given month/year
function monthRange(month, year) {
  const m    = String(month + 1).padStart(2, '0');
  const last = new Date(year, month + 1, 0).getDate();
  return { from: `${year}-${m}-01`, to: `${year}-${m}-${String(last).padStart(2, '0')}` };
}

export default function Dashboard({ openAdd, goToLog }) {
  const { settings, expCats, expenses, credits, fmt, getMonthExpenses, getMonthCredits } = useApp();
  const now = new Date();
  const month = now.getMonth();
  const year  = now.getFullYear();
  const range = monthRange(month, year);

  const monthExp = getMonthExpenses(month, year);
  const monthCrd = getMonthCredits(month, year);

  const totalExp = monthExp.reduce((s, e) => s + e.amount, 0);
  const totalCrd = monthCrd.reduce((s, c) => s + c.amount, 0);
  const netBalance = totalCrd - totalExp;

  const p1Exp   = monthExp.filter(e => e.person === 1).reduce((s, e) => s + e.amount, 0);
  const p2Exp   = monthExp.filter(e => e.person === 2).reduce((s, e) => s + e.amount, 0);
  const p1Count = monthExp.filter(e => e.person === 1).length;
  const p2Count = monthExp.filter(e => e.person === 2).length;

  const catsWithBudget = expCats.filter(c => (c.budget?.p1 || 0) + (c.budget?.p2 || 0) > 0);

  const recent = [
    ...monthExp.map(e => ({ ...e, kind: 'expense' })),
    ...monthCrd.map(c => ({ ...c, kind: 'credit' })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date) || b.createdAt - a.createdAt).slice(0, 8);

  return (
    <>
      {/* Hero */}
      <div className="month-hero">
        <div className="hero-label">
          {now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })} · Total Spent
        </div>
        <div className="hero-amount">{fmt(totalExp)}</div>
        <div className="hero-sub">
          {totalCrd > 0 && `${fmt(totalCrd)} credited this month`}
        </div>
        {totalCrd > 0 && (
          <div className="net-balance">
            {netBalance >= 0 ? '✅' : '⚠️'} Net: {netBalance >= 0 ? '+' : ''}{fmt(netBalance)}
          </div>
        )}
      </div>

      {/* Partner split */}
      <div className="two-col">
        <div className="partner-card p1" style={{ cursor: 'pointer' }} onClick={() => goToLog({ person: 1, ...range })}>
          <div className="pc-name">{settings.p1.emoji} {settings.p1.name}</div>
          <div className="pc-amount">{fmt(p1Exp)}</div>
          <div className="pc-sub">{p1Count} expense{p1Count !== 1 ? 's' : ''} · tap to view</div>
        </div>
        <div className="partner-card p2" style={{ cursor: 'pointer' }} onClick={() => goToLog({ person: 2, ...range })}>
          <div className="pc-name">{settings.p2.emoji} {settings.p2.name}</div>
          <div className="pc-amount">{fmt(p2Exp)}</div>
          <div className="pc-sub">{p2Count} expense{p2Count !== 1 ? 's' : ''} · tap to view</div>
        </div>
      </div>

      {/* Budget progress */}
      <div className="card">
        <div className="card-title">🎯 Budget Progress</div>
        {catsWithBudget.length === 0 ? (
          <div className="empty-state" style={{ padding: '12px' }}>
            <p>No budgets set. Go to Buckets to configure!</p>
          </div>
        ) : (() => {
          const grandBudget = catsWithBudget.reduce((s, c) => s + (c.budget?.p1 || 0) + (c.budget?.p2 || 0), 0);
          const grandSpent  = catsWithBudget.reduce((s, c) =>
            s + monthExp.filter(e => e.categoryId === c.id).reduce((ss, e) => ss + e.amount, 0), 0);
          const grandPct    = grandBudget > 0 ? Math.min(100, (grandSpent / grandBudget) * 100) : 0;
          const grandOver   = grandSpent > grandBudget;
          const grandColor  = grandOver ? 'var(--danger)' : grandPct >= 80 ? 'var(--warning)' : 'var(--success)';
          return (
            <>
              {/* Grand total summary */}
              <div style={{ background: 'var(--bg)', borderRadius: '10px', padding: '10px 12px', marginBottom: '14px', border: '1.5px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text)' }}>Total Budget</span>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: grandColor }}>
                    {fmt(grandSpent)} <span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: '0.75rem' }}>/ {fmt(grandBudget)}</span>
                  </span>
                </div>
                <div className="budget-bar-bg" style={{ height: '8px' }}>
                  <div style={{ width: `${grandPct}%`, height: '100%', borderRadius: '99px', background: grandColor, transition: 'width 0.5s ease' }} />
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: '4px', textAlign: 'right' }}>
                  {Math.round(grandPct)}% used · {fmt(Math.max(0, grandBudget - grandSpent))} remaining
                </div>
              </div>
              {catsWithBudget.map(cat => (
                <StackedBudgetBar key={cat.id} cat={cat} monthExp={monthExp} settings={settings} fmt={fmt} goToLog={goToLog} range={range} />
              ))}
            </>
          );
        })()}
      </div>

      {/* Recent activity */}
      <div className="card">
        <div className="card-title">⏱️ Recent Activity</div>
        {recent.length === 0 ? (
          <div className="empty-state">
            <div className="big">🌟</div>
            <p>No activity yet. Tap + Add Entry to get started!</p>
          </div>
        ) : (
          recent.map(entry => <ActivityItem key={entry.id} entry={entry} />)
        )}
      </div>
    </>
  );
}

// ── Stacked budget bar ────────────────────────────────────────────────────────
function StackedBudgetBar({ cat, monthExp, settings, fmt, goToLog, range }) {
  const p1Budget   = cat.budget?.p1 || 0;
  const p2Budget   = cat.budget?.p2 || 0;
  const totalBudget = p1Budget + p2Budget;
  if (totalBudget === 0) return null;

  const p1Spent = monthExp.filter(e => e.categoryId === cat.id && e.person === 1).reduce((s, e) => s + e.amount, 0);
  const p2Spent = monthExp.filter(e => e.categoryId === cat.id && e.person === 2).reduce((s, e) => s + e.amount, 0);
  const totalSpent = p1Spent + p2Spent;
  const isOver  = totalSpent > totalBudget;

  const p1Pct = Math.min(100, (p1Spent / totalBudget) * 100);
  const p2Pct = Math.min(100 - p1Pct, (p2Spent / totalBudget) * 100);

  const spentPct  = totalBudget > 0 ? totalSpent / totalBudget : 0;
  const amtColor  = isOver ? 'var(--danger)' : spentPct >= 0.8 ? 'var(--warning)' : 'var(--success)';
  const barP1 = isOver ? 'var(--danger)' : cat.color;
  const barP2 = isOver ? '#fca5a5'       : cat.color + 'AA';

  return (
    <div className="budget-item">
      <div className="budget-row" style={{ cursor: 'pointer' }} onClick={() => goToLog({ categoryId: cat.id, ...range })}>
        <div className="budget-label">{cat.emoji} {cat.name}</div>
        <div className="budget-amounts" style={{ color: amtColor }}>
          {fmt(totalSpent)} <span style={{ color: 'var(--muted)', fontWeight: 400 }}>/ {fmt(totalBudget)}</span>
        </div>
      </div>
      <div className="budget-bar-bg" style={{ cursor: 'pointer' }} onClick={() => goToLog({ categoryId: cat.id, ...range })}>
        <div style={{ display: 'flex', height: '100%', borderRadius: '99px', overflow: 'hidden' }}>
          <div style={{ width: `${p1Pct}%`, background: barP1, transition: 'width 0.5s ease' }} />
          <div style={{ width: `${p2Pct}%`, background: barP2, transition: 'width 0.5s ease' }} />
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', marginTop: '3px' }}>
        <span style={{ color: settings.p1.color, fontWeight: 600, cursor: 'pointer' }}
          onClick={() => goToLog({ person: 1, categoryId: cat.id, ...range })}>
          ● {settings.p1.name} {fmt(p1Spent)}
        </span>
        <span style={{ color: settings.p2.color, fontWeight: 600, cursor: 'pointer' }}
          onClick={() => goToLog({ person: 2, categoryId: cat.id, ...range })}>
          {settings.p2.name} {fmt(p2Spent)} ●
        </span>
      </div>
    </div>
  );
}

// ── Recent activity item ──────────────────────────────────────────────────────
function ActivityItem({ entry }) {
  const { expCats, incCats, settings, fmt } = useApp();
  const isExpense = entry.kind === 'expense';
  const cats = isExpense ? expCats : incCats;
  const cat  = cats.find(c => c.id === entry.categoryId) || { emoji: '❓', color: '#ccc', name: 'Unknown' };
  const p    = entry.person === 1 ? settings.p1 : settings.p2;
  const d    = new Date(entry.date + 'T00:00:00');
  const dateStr = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  return (
    <div className="entry-item" style={{ cursor: 'default' }}>
      <div className="entry-icon" style={{ background: `${cat.color}20`, color: cat.color }}>
        {cat.emoji}
      </div>
      <div className="entry-info">
        <div className="entry-title">{cat.name}</div>
        <div className="entry-meta">
          <span className="person-dot" style={{ background: p.color }} />
          {p.name} · {dateStr}
          {isExpense && entry.recurringId && <span className="badge badge-recurring">🔁 recurring</span>}
        </div>
        {entry.note && <div className="entry-note">{entry.note}</div>}
      </div>
      <div className={`entry-amount ${isExpense ? 'expense' : 'income'}`}>
        {isExpense ? '' : '+'}{fmt(entry.amount)}
      </div>
    </div>
  );
}
