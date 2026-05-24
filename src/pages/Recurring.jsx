import { useApp } from '../AppContext.jsx';
import { showToast } from '../App.jsx';
import { format, addMonths } from 'date-fns';

const FREQ_LABEL = { monthly: 'Monthly', weekly: 'Weekly', yearly: 'Yearly' };

export default function Recurring({ openRec }) {
  const { recurring, expCats, settings, fmt, deleteRecurring, toggleRecurring, expenses } = useApp();
  const now = new Date();

  const handleDelete = (id) => {
    if (!confirm('Delete this recurring template? Future auto-expenses won\'t be generated, but past ones remain.')) return;
    deleteRecurring(id);
    showToast('Recurring deleted');
  };

  const active   = recurring.filter(r => r.active);
  const inactive = recurring.filter(r => !r.active);

  // Build upcoming preview (next 3 months)
  const upcoming = [];
  for (let i = 0; i < 3; i++) {
    const d = addMonths(now, i);
    const ym = format(d, 'yyyy-MM');
    active.forEach(t => {
      const startYM = t.startDate ? t.startDate.slice(0, 7) : '0000-00';
      if (ym < startYM) return;
      // Check if already generated
      const exists = expenses.some(e => e.recurringId === t.id && e.date.startsWith(ym));
      const cat = expCats.find(c => c.id === t.categoryId);
      upcoming.push({ template: t, ym, monthLabel: format(d, 'MMMM yyyy'), exists, cat });
    });
  }

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700 }}>🔁 Recurring Expenses</h2>
        <button className="btn btn-primary btn-sm" onClick={() => openRec()}>+ Add</button>
      </div>

      {/* Active */}
      {active.length > 0 && (
        <>
          <div className="section-title">✅ Active</div>
          {active.map(t => <RecurringCard key={t.id} t={t} onEdit={() => openRec({ editRec: t })} onDelete={handleDelete} onToggle={toggleRecurring} />)}
        </>
      )}

      {/* Inactive */}
      {inactive.length > 0 && (
        <>
          <div className="section-title">⏸️ Paused</div>
          {inactive.map(t => <RecurringCard key={t.id} t={t} onEdit={() => openRec({ editRec: t })} onDelete={handleDelete} onToggle={toggleRecurring} />)}
        </>
      )}

      {recurring.length === 0 && (
        <div className="empty-state">
          <div className="big">🔁</div>
          <p>No recurring expenses yet.</p>
          <p style={{ marginTop: '6px', fontSize: '0.8rem' }}>Add loan EMIs, subscriptions, or any monthly fixed costs.</p>
          <button className="btn btn-primary btn-sm mt-12" onClick={() => openRec()}>+ Add Recurring</button>
        </div>
      )}

      {/* Upcoming preview */}
      {upcoming.length > 0 && (
        <div className="card" style={{ marginTop: '14px' }}>
          <div className="card-title">📅 Upcoming (next 3 months)</div>
          {upcoming.map((u, i) => {
            const p = u.template.person === 1 ? settings.p1 : settings.p2;
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ fontSize: '1.1rem' }}>{u.cat?.emoji || '❓'}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{u.cat?.name || 'Unknown'} · {u.monthLabel}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>{p.emoji} {p.name} · {FREQ_LABEL[u.template.frequency]}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{fmt(u.template.amount)}</span>
                  {u.exists ? (
                    <span className="badge badge-recurring">✅ done</span>
                  ) : (
                    <span className="badge" style={{ background: '#fef3c7', color: '#92400e' }}>⏳ pending</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

function RecurringCard({ t, onEdit, onDelete, onToggle }) {
  const { expCats, settings, fmt } = useApp();
  const cat = expCats.find(c => c.id === t.categoryId) || { emoji: '❓', color: '#ccc', name: 'Unknown' };
  const p   = t.person === 1 ? settings.p1 : settings.p2;

  return (
    <div className={`rec-item ${t.active ? '' : 'inactive'}`}>
      <div className="cat-manage-icon" style={{ background: `${cat.color}20`, color: cat.color }}>
        {cat.emoji}
      </div>
      <div className="rec-info">
        <div className="rec-name">{cat.name}</div>
        <div className="rec-sub">
          <span className={`badge badge-${t.person === 1 ? 'p1' : 'p2'}`}>{p.emoji} {p.name}</span>
          <span>{FREQ_LABEL[t.frequency]}</span>
          {t.dayOfMonth && <span>· Day {t.dayOfMonth}</span>}
          {t.note && <span>· {t.note}</span>}
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
        <span className="rec-amount">{fmt(t.amount)}</span>
        <div style={{ display: 'flex', gap: '4px' }}>
          <button
            className={`toggle ${t.active ? 'on' : ''}`}
            onClick={() => onToggle(t.id)}
            title={t.active ? 'Pause' : 'Resume'}
          />
          <button className="btn-icon" onClick={onEdit} title="Edit">✏️</button>
          <button className="btn-icon danger" onClick={() => onDelete(t.id)} title="Delete">🗑️</button>
        </div>
      </div>
    </div>
  );
}
