import { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { showToast } from '../App.jsx';

const CAT_EMOJIS = ['🍽️','🏦','🏥','🎉','🛍️','🚗','✈️','🏠','💡','📱','💊','🎓','🐾','🌿','☕','🎬','🏋️','👔','🎁','🔧','💰','🛒','🍕','🎮','📚','🌊','🎵','💄','⚡','💼','💵','📈','🌺','🧘','🖥️','🎸'];
const CAT_COLORS = ['#ef4444','#f97316','#f59e0b','#10b981','#3b82f6','#8b5cf6','#ec4899','#06b6d4','#84cc16','#6366f1','#e84393','#14b8a6','#f43f5e','#a855f7','#0ea5e9','#d97706','#16a34a','#2563eb'];

// ── Collapsible row picker ────────────────────────────────────────────────────
function CollapsiblePicker({ preview, label, open, onToggle, children }) {
  return (
    <div className="form-group">
      <div
        onClick={onToggle}
        style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '9px 12px', border: '1.5px solid var(--border)',
          borderRadius: '10px', background: '#fff', cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <span style={{ fontSize: '1.15rem', lineHeight: 1 }}>{preview}</span>
        <span style={{ flex: 1, fontSize: '0.8rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
        <span style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>{open ? '▲' : '▼'}</span>
      </div>
      {open && <div style={{ marginTop: '8px' }}>{children}</div>}
    </div>
  );
}

export default function CategoryModal({ editCat, catType = 'expense', onClose }) {
  const { addExpCat, updateExpCat, addIncCat, updateIncCat, settings } = useApp();
  const isEdit   = !!editCat;
  const isIncome = catType === 'income';

  const initBudget = editCat?.budget;
  const [name,        setName]        = useState(editCat?.name  || '');
  const [emoji,       setEmoji]       = useState(editCat?.emoji || (isIncome ? '💼' : '🍽️'));
  const [color,       setColor]       = useState(editCat?.color || (isIncome ? '#10b981' : '#f97316'));
  const [p1Budget,    setP1Budget]    = useState(String(initBudget?.p1 ?? 0));
  const [p2Budget,    setP2Budget]    = useState(String(initBudget?.p2 ?? 0));
  const [customEmoji, setCustomEmoji] = useState('');
  const [showEmoji,   setShowEmoji]   = useState(false);
  const [showColor,   setShowColor]   = useState(false);

  const totalBudget = (parseFloat(p1Budget) || 0) + (parseFloat(p2Budget) || 0);

  const handleSubmit = () => {
    if (!name.trim()) { showToast('Enter a name'); return; }
    const data = {
      name: name.trim(), emoji, color,
      ...(isIncome ? {} : { budget: { p1: parseFloat(p1Budget) || 0, p2: parseFloat(p2Budget) || 0 } }),
    };
    if (isEdit) {
      isIncome ? updateIncCat(editCat.id, data) : updateExpCat(editCat.id, data);
      showToast('Updated!');
    } else {
      isIncome ? addIncCat(data) : addExpCat(data);
      showToast(`${isIncome ? 'Income type' : 'Bucket'} added!`);
    }
    onClose();
  };

  const selectEmoji = (e) => { setEmoji(e); setCustomEmoji(''); };

  return (
    <div className="modal-overlay show" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">
            {isEdit ? 'Edit' : 'Add'} {isIncome ? 'Income Type' : 'Expense Bucket'}
          </span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Preview */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', padding: '12px', background: `${color}15`, borderRadius: '12px' }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: `${color}25`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>{emoji}</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>{name || (isIncome ? 'Income Type' : 'New Bucket')}</div>
            {!isIncome && (
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                {totalBudget > 0 ? `Total budget: ${totalBudget.toLocaleString('en-IN')}/month` : 'No budget set'}
              </div>
            )}
          </div>
        </div>

        {/* Name */}
        <div className="form-group">
          <label className="form-label">Name</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder={isIncome ? 'e.g. Salary' : 'e.g. Groceries'} autoFocus />
        </div>

        {/* Icon — collapsible */}
        <CollapsiblePicker
          preview={emoji}
          label="Icon"
          open={showEmoji}
          onToggle={() => setShowEmoji(o => !o)}
        >
          <div className="cat-emoji-picker" style={{ marginBottom: '6px' }}>
            {CAT_EMOJIS.map(e => (
              <span key={e} className={`emoji-opt ${e === emoji ? 'selected' : ''}`} onClick={() => selectEmoji(e)}>{e}</span>
            ))}
          </div>
          <input
            type="text" placeholder="Or type a custom emoji" maxLength={2}
            value={customEmoji}
            onChange={e => { setCustomEmoji(e.target.value); if (e.target.value) setEmoji(e.target.value); }}
          />
        </CollapsiblePicker>

        {/* Color — collapsible */}
        <CollapsiblePicker
          preview={<span style={{ width: 18, height: 18, borderRadius: '50%', background: color, display: 'inline-block', border: '2px solid rgba(0,0,0,0.1)' }} />}
          label="Color"
          open={showColor}
          onToggle={() => setShowColor(o => !o)}
        >
          <div className="cat-color-picker">
            {CAT_COLORS.map(c => (
              <div key={c} className={`color-dot ${c === color ? 'selected' : ''}`} style={{ background: c }} onClick={() => setColor(c)} />
            ))}
          </div>
        </CollapsiblePicker>

        {/* Budget — per partner */}
        {!isIncome && (
          <div className="form-group">
            <label className="form-label">Monthly Budget</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: settings.p1.color, marginBottom: '4px' }}>
                  {settings.p1.emoji} {settings.p1.name}
                </div>
                <input type="number" min="0" step="100" value={p1Budget} onChange={e => setP1Budget(e.target.value)} placeholder="0" />
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: settings.p2.color, marginBottom: '4px' }}>
                  {settings.p2.emoji} {settings.p2.name}
                </div>
                <input type="number" min="0" step="100" value={p2Budget} onChange={e => setP2Budget(e.target.value)} placeholder="0" />
              </div>
            </div>
            {totalBudget > 0 && (
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '5px' }}>
                Combined total: <strong>{totalBudget.toLocaleString('en-IN')}/month</strong>
              </div>
            )}
          </div>
        )}

        <button className={`btn ${isIncome ? 'btn-success' : 'btn-primary'}`} onClick={handleSubmit}>
          {isEdit ? '✏️ Update' : `+ Add ${isIncome ? 'Income Type' : 'Bucket'}`}
        </button>
        <button className="btn btn-secondary" onClick={onClose} style={{ marginTop: '8px' }}>Cancel</button>
      </div>
    </div>
  );
}
