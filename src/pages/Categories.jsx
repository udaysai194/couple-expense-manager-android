import { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { showToast } from '../App.jsx';

export default function Categories({ openCat }) {
  const [tab, setTab] = useState('expense');
  const { expCats, incCats, expenses, credits, fmt, settings, deleteExpCat, deleteIncCat } = useApp();
  const now = new Date();
  const month = now.getMonth();
  const year  = now.getFullYear();

  const monthExp = expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === month && d.getFullYear() === year;
  });

  const handleDeleteExp = (id) => {
    const used = expenses.filter(e => e.categoryId === id).length;
    if (used > 0 && !confirm(`This bucket has ${used} expense(s). Delete anyway?`)) return;
    deleteExpCat(id);
    showToast('Bucket deleted');
  };
  const handleDeleteInc = (id) => {
    const used = credits.filter(c => c.categoryId === id).length;
    if (used > 0 && !confirm(`This income type has ${used} credit(s). Delete anyway?`)) return;
    deleteIncCat(id);
    showToast('Income type deleted');
  };

  return (
    <>
      <div className="log-tabs">
        <button className={`log-tab ${tab === 'expense' ? 'active' : ''}`} onClick={() => setTab('expense')}>💸 Expense Buckets</button>
        <button className={`log-tab ${tab === 'income' ? 'active' : ''}`} onClick={() => setTab('income')}>💰 Income Types</button>
      </div>

      {tab === 'expense' ? (
        <>
          {/* Grand total summary across all budgeted buckets */}
          {(() => {
            const budgeted    = expCats.filter(c => (c.budget?.p1 || 0) + (c.budget?.p2 || 0) > 0);
            if (budgeted.length === 0) return null;
            const grandBudget = budgeted.reduce((s, c) => s + (c.budget?.p1 || 0) + (c.budget?.p2 || 0), 0);
            const grandSpent  = budgeted.reduce((s, c) =>
              s + monthExp.filter(e => e.categoryId === c.id).reduce((ss, e) => ss + e.amount, 0), 0);
            const grandPct    = grandBudget > 0 ? Math.min(100, (grandSpent / grandBudget) * 100) : 0;
            const grandOver   = grandSpent > grandBudget;
            const grandColor  = grandOver ? 'var(--danger)' : grandPct >= 80 ? 'var(--warning)' : 'var(--success)';
            return (
              <div className="card" style={{ marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text)' }}>📊 Total Budget</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: grandColor }}>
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
            );
          })()}
          {expCats.map(cat => {
            const p1Budget   = cat.budget?.p1 || 0;
            const p2Budget   = cat.budget?.p2 || 0;
            const totalBudget = p1Budget + p2Budget;
            const p1Spent = monthExp.filter(e => e.categoryId === cat.id && e.person === 1).reduce((s, e) => s + e.amount, 0);
            const p2Spent = monthExp.filter(e => e.categoryId === cat.id && e.person === 2).reduce((s, e) => s + e.amount, 0);
            const totalSpent  = p1Spent + p2Spent;
            const isOver  = totalBudget > 0 && totalSpent > totalBudget;
            const p1Pct   = totalBudget > 0 ? Math.min(100, (p1Spent / totalBudget) * 100) : 0;
            const p2Pct   = totalBudget > 0 ? Math.min(100 - p1Pct, (p2Spent / totalBudget) * 100) : 0;
            const spentPct = totalBudget > 0 ? totalSpent / totalBudget : 0;
            const amtColor = isOver ? 'var(--danger)' : spentPct >= 0.8 ? 'var(--warning)' : totalBudget > 0 ? 'var(--success)' : 'var(--muted)';
            const barP1   = isOver ? 'var(--danger)' : cat.color;
            const barP2   = isOver ? '#fca5a5'       : cat.color + 'AA';
            return (
              <div key={cat.id} className="cat-manage-item" style={{ flexWrap: 'wrap' }}>
                <div className="cat-manage-icon" style={{ background: `${cat.color}20`, color: cat.color }}>
                  {cat.emoji}
                </div>
                <div className="cat-manage-info">
                  <div className="cat-manage-name">{cat.name}</div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginTop: '2px' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: amtColor }}>{fmt(totalSpent)}</span>
                    {totalBudget > 0
                      ? <span style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>/ {fmt(totalBudget)} this month</span>
                      : <span style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>spent · No budget set</span>}
                  </div>
                  {totalBudget > 0 && (
                    <>
                      <div className="budget-bar-bg" style={{ marginTop: '5px' }}>
                        <div style={{ display: 'flex', height: '100%', borderRadius: '99px', overflow: 'hidden' }}>
                          <div style={{ width: `${p1Pct}%`, background: barP1, transition: 'width 0.5s ease' }} />
                          <div style={{ width: `${p2Pct}%`, background: barP2, transition: 'width 0.5s ease' }} />
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', marginTop: '3px' }}>
                        <span style={{ color: settings.p1.color, fontWeight: 600 }}>● {settings.p1.name} {fmt(p1Spent)}</span>
                        <span style={{ color: settings.p2.color, fontWeight: 600 }}>{settings.p2.name} {fmt(p2Spent)} ●</span>
                      </div>
                    </>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button className="btn-icon" onClick={() => openCat({ editCat: cat, catType: 'expense' })} title="Edit">✏️</button>
                  <button className="btn-icon danger" onClick={() => handleDeleteExp(cat.id)} title="Delete">🗑️</button>
                </div>
              </div>
            );
          })}
          <button className="btn btn-primary" onClick={() => openCat({ catType: 'expense' })}>
            + Add Expense Bucket
          </button>
        </>
      ) : (
        <>
          {incCats.map(cat => {
            const earned = credits.filter(c => c.categoryId === cat.id).reduce((s, c) => s + c.amount, 0);
            return (
              <div key={cat.id} className="cat-manage-item">
                <div className="cat-manage-icon" style={{ background: `${cat.color}20`, color: cat.color }}>
                  {cat.emoji}
                </div>
                <div className="cat-manage-info">
                  <div className="cat-manage-name">{cat.name}</div>
                  <div className="cat-manage-sub">Total credited: {fmt(earned)}</div>
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button className="btn-icon" onClick={() => openCat({ editCat: cat, catType: 'income' })} title="Edit">✏️</button>
                  <button className="btn-icon danger" onClick={() => handleDeleteInc(cat.id)} title="Delete">🗑️</button>
                </div>
              </div>
            );
          })}
          <button className="btn btn-success" onClick={() => openCat({ catType: 'income' })}>
            + Add Income Type
          </button>
        </>
      )}
    </>
  );
}
