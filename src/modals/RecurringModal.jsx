import { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { showToast } from '../App.jsx';
import { format } from 'date-fns';

const FREQ_OPTIONS = [
  { value: 'monthly', label: '📅 Monthly' },
  { value: 'weekly',  label: '📆 Weekly'  },
  { value: 'yearly',  label: '🗓️ Yearly'  },
];

export default function RecurringModal({ editRec, onClose }) {
  const { settings, expCats, addRecurring, updateRecurring } = useApp();
  const isEdit = !!editRec;

  const [person,     setPerson]    = useState(editRec?.person     || 1);
  const [catId,      setCatId]     = useState(editRec?.categoryId || expCats[0]?.id || '');
  const [amount,     setAmount]    = useState(editRec?.amount     ? String(editRec.amount) : '');
  const [note,       setNote]      = useState(editRec?.note       || '');
  const [frequency,  setFrequency] = useState(editRec?.frequency  || 'monthly');
  const [dayOfMonth, setDayOfMonth]= useState(editRec?.dayOfMonth || 1);
  const [startDate,  setStartDate] = useState(editRec?.startDate  || format(new Date(), 'yyyy-MM-dd'));

  const handleSubmit = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { showToast('Enter a valid amount'); return; }
    if (!catId)           { showToast('Select a category'); return; }

    const data = { person, categoryId: catId, amount: amt, note, frequency, dayOfMonth: parseInt(dayOfMonth), startDate };

    if (isEdit) {
      updateRecurring(editRec.id, data);
      showToast('Recurring updated!');
    } else {
      addRecurring(data);
      showToast('Recurring added! 🔁');
    }
    onClose();
  };

  const selectedCat = expCats.find(c => c.id === catId);

  return (
    <div className="modal-overlay show" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{isEdit ? 'Edit' : 'Add'} Recurring Expense</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div style={{ background: 'var(--accent-light)', borderRadius: '10px', padding: '10px 13px', marginBottom: '14px', fontSize: '0.8rem', color: 'var(--accent)' }}>
          🔁 Recurring expenses auto-generate at the start of each month
        </div>

        {/* Who */}
        <div className="form-group">
          <label className="form-label">Who?</label>
          <div className="person-toggle">
            <button className={`person-btn p1 ${person === 1 ? 'active' : ''}`} onClick={() => setPerson(1)}>
              {settings.p1.emoji} {settings.p1.name}
            </button>
            <button className={`person-btn p2 ${person === 2 ? 'active' : ''}`} onClick={() => setPerson(2)}>
              {settings.p2.emoji} {settings.p2.name}
            </button>
          </div>
        </div>

        {/* Category */}
        <div className="form-group">
          <label className="form-label">Expense Category</label>
          {expCats.length === 0 ? (
            <div className="text-muted">No expense categories yet.</div>
          ) : (
            <div className="cat-grid">
              {expCats.map(c => (
                <div key={c.id} className={`cat-btn ${catId === c.id ? 'active' : ''}`} onClick={() => setCatId(c.id)}>
                  <div className="cat-icon">{c.emoji}</div>
                  <div className="cat-name">{c.name}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Amount */}
        <div className="form-group">
          <label className="form-label">Amount ({settings.currency.symbol})</label>
          <input type="number" placeholder="0.00" min="0" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} />
        </div>

        {/* Frequency */}
        <div className="form-group">
          <label className="form-label">Frequency</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {FREQ_OPTIONS.map(f => (
              <button
                key={f.value}
                className={`type-btn expense ${frequency === f.value ? 'active' : ''}`}
                style={{ flex: 1, fontSize: '0.78rem' }}
                onClick={() => setFrequency(f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Day of month (monthly only) */}
        {frequency === 'monthly' && (
          <div className="form-group">
            <label className="form-label">Day of Month (1–28)</label>
            <input
              type="number" min="1" max="28" value={dayOfMonth}
              onChange={e => setDayOfMonth(e.target.value)}
              placeholder="1"
            />
          </div>
        )}

        {/* Start date */}
        <div className="form-group">
          <label className="form-label">Start Date</label>
          <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
        </div>

        {/* Note */}
        <div className="form-group">
          <label className="form-label">Label / Note</label>
          <input type="text" placeholder="e.g. Netflix, Home Loan EMI…" value={note} onChange={e => setNote(e.target.value)} />
        </div>

        {/* Preview */}
        {selectedCat && amount && (
          <div style={{ background: `${selectedCat.color}15`, border: `1px solid ${selectedCat.color}30`, borderRadius: '10px', padding: '10px 13px', marginBottom: '12px', fontSize: '0.82rem' }}>
            <strong>Preview:</strong> {selectedCat.emoji} {selectedCat.name} · {settings.currency.symbol}{amount} ·{' '}
            {frequency === 'monthly' ? `Every month on day ${dayOfMonth}` : frequency === 'weekly' ? 'Every week' : 'Every year'}
            {note && ` · ${note}`}
          </div>
        )}

        <button className="btn btn-primary" onClick={handleSubmit}>
          {isEdit ? '✏️ Update Recurring' : '🔁 Add Recurring Expense'}
        </button>
        <button className="btn btn-secondary" onClick={onClose} style={{ marginTop: '8px' }}>Cancel</button>
      </div>
    </div>
  );
}
