import { useState, useEffect } from 'react';
import { useApp } from '../AppContext.jsx';
import { showToast } from '../App.jsx';
import { format } from 'date-fns';

export default function AddEntryModal({ editEntry, defaultType = 'expense', onClose }) {
  const { settings, expCats, incCats, addExpense, updateExpense, addCredit, updateCredit, fmt } = useApp();

  const isEdit = !!editEntry;
  const [type,   setType]   = useState(editEntry?.kind || defaultType);
  const [person, setPerson] = useState(editEntry?.person || 1);
  const [catId,  setCatId]  = useState(editEntry?.categoryId || '');
  const [amount, setAmount] = useState(editEntry?.amount ? String(editEntry.amount) : '');
  const [date,   setDate]   = useState(editEntry?.date || format(new Date(), 'yyyy-MM-dd'));
  const [note,   setNote]   = useState(editEntry?.note || '');

  const cats = type === 'expense' ? expCats : incCats;

  // Auto-select first cat when type changes
  useEffect(() => {
    if (!editEntry) {
      setCatId(cats[0]?.id || '');
    }
  }, [type]);

  const handleSubmit = () => {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { showToast('Enter a valid amount'); return; }
    if (!date)             { showToast('Pick a date'); return; }
    if (!catId)            { showToast('Select a category'); return; }

    const data = { person, categoryId: catId, amount: amt, date, note };

    if (isEdit) {
      if (editEntry.kind === 'expense') updateExpense(editEntry.id, data);
      else                              updateCredit(editEntry.id, data);
      showToast('Entry updated ✏️');
    } else {
      if (type === 'expense') addExpense(data);
      else                    addCredit(data);
      showToast(type === 'expense' ? 'Expense added 💸' : 'Credit added 💰');
    }
    onClose();
  };

  return (
    <div className="modal-overlay show" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{isEdit ? 'Edit Entry' : 'Add Entry'}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Type toggle — only show when adding, not editing */}
        {!isEdit && (
          <div className="type-toggle">
            <button
              className={`type-btn expense ${type === 'expense' ? 'active' : ''}`}
              onClick={() => setType('expense')}
            >
              💸 Expense
            </button>
            <button
              className={`type-btn credit ${type === 'credit' ? 'active' : ''}`}
              onClick={() => setType('credit')}
            >
              💰 Credit
            </button>
          </div>
        )}

        {/* Who */}
        <div className="form-group">
          <label className="form-label">Who?</label>
          <div className="person-toggle">
            <button
              className={`person-btn p1 ${person === 1 ? 'active' : ''}`}
              onClick={() => setPerson(1)}
            >
              {settings.p1.emoji} {settings.p1.name}
            </button>
            <button
              className={`person-btn p2 ${person === 2 ? 'active' : ''}`}
              onClick={() => setPerson(2)}
            >
              {settings.p2.emoji} {settings.p2.name}
            </button>
          </div>
        </div>

        {/* Amount */}
        <div className="form-group">
          <label className="form-label">Amount ({settings.currency.symbol})</label>
          <input
            type="number" placeholder="0.00" min="0" step="0.01"
            value={amount} onChange={e => setAmount(e.target.value)}
            autoFocus={!isEdit}
          />
        </div>

        {/* Category */}
        <div className="form-group">
          <label className="form-label">{type === 'expense' ? 'Expense Bucket' : 'Income Type'}</label>
          {cats.length === 0 ? (
            <div className="text-muted">No categories yet. Add them in Buckets tab!</div>
          ) : (
            <div className="cat-grid">
              {cats.map(c => (
                <div
                  key={c.id}
                  className={`cat-btn ${type === 'credit' ? 'income' : ''} ${catId === c.id ? 'active' : ''}`}
                  onClick={() => setCatId(c.id)}
                >
                  <div className="cat-icon">{c.emoji}</div>
                  <div className="cat-name">{c.name}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Date */}
        <div className="form-group">
          <label className="form-label">Date</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} />
        </div>

        {/* Note */}
        <div className="form-group">
          <label className="form-label">Note (optional)</label>
          <textarea
            placeholder={type === 'expense' ? 'What was this for?' : 'Source / description…'}
            value={note} onChange={e => setNote(e.target.value)}
          />
        </div>

        <button className="btn btn-primary" onClick={handleSubmit}>
          {isEdit ? '✏️ Update Entry' : type === 'expense' ? '💸 Add Expense' : '💰 Add Credit'}
        </button>
        <button className="btn btn-secondary" onClick={onClose} style={{ marginTop: '8px' }}>Cancel</button>
      </div>
    </div>
  );
}
