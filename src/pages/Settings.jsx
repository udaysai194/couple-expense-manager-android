import { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { showToast } from '../App.jsx';

const P_COLORS = ['#e84393','#3b82f6','#10b981','#f97316','#8b5cf6','#ef4444','#06b6d4','#f59e0b','#6366f1','#ec4899','#14b8a6','#84cc16','#0ea5e9','#a855f7'];
const P_EMOJIS = ['💕','💙','❤️','💚','💛','🧡','💜','🖤','🤍','🌸','⭐','🔥','🌈','🎯','👑','💎','🦋','🌺','🎵','✨','🏠','🎮'];

// ── Collapsible row picker (reused in both emoji and color) ───────────────────
function CollapsiblePicker({ preview, label, open, onToggle, children }) {
  return (
    <div style={{ marginTop: '6px' }}>
      <div
        onClick={onToggle}
        style={{
          display: 'flex', alignItems: 'center', gap: '10px',
          padding: '7px 10px', border: '1.5px solid var(--border)',
          borderRadius: '10px', background: '#fff', cursor: 'pointer',
          userSelect: 'none',
        }}
      >
        <span style={{ fontSize: '1.05rem', lineHeight: 1 }}>{preview}</span>
        <span style={{ flex: 1, fontSize: '0.72rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</span>
        <span style={{ color: 'var(--muted)', fontSize: '0.72rem' }}>{open ? '▲' : '▼'}</span>
      </div>
      {open && <div style={{ marginTop: '7px' }}>{children}</div>}
    </div>
  );
}

export default function Settings() {
  const { settings, updateSettings, exportAll, importAll } = useApp();

  const [p1Name,  setP1Name]  = useState(settings.p1.name);
  const [p1Emoji, setP1Emoji] = useState(settings.p1.emoji);
  const [p1Color, setP1Color] = useState(settings.p1.color);
  const [p2Name,  setP2Name]  = useState(settings.p2.name);
  const [p2Emoji, setP2Emoji] = useState(settings.p2.emoji);
  const [p2Color, setP2Color] = useState(settings.p2.color);
  const [currSym, setCurrSym] = useState(settings.currency.symbol);
  const [currName,setCurrName]= useState(settings.currency.name);

  const save = () => {
    updateSettings({
      p1: { name: p1Name.trim() || 'Partner 1', emoji: p1Emoji, color: p1Color },
      p2: { name: p2Name.trim() || 'Partner 2', emoji: p2Emoji, color: p2Color },
      currency: { symbol: currSym || '₹', name: currName || 'INR' },
    });
    showToast('Settings saved! 🎉');
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        importAll(JSON.parse(ev.target.result));
        showToast('Data imported ✅');
      } catch { showToast('Invalid file'); }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <>
      <div className="settings-block">
        <h3>💑 Partners</h3>
        <PartnerForm
          label="Partner 1"
          name={p1Name} onNameChange={setP1Name}
          emoji={p1Emoji} onEmojiChange={setP1Emoji}
          color={p1Color} onColorChange={setP1Color}
        />
        <PartnerForm
          label="Partner 2"
          name={p2Name} onNameChange={setP2Name}
          emoji={p2Emoji} onEmojiChange={setP2Emoji}
          color={p2Color} onColorChange={setP2Color}
        />
      </div>

      <div className="settings-block">
        <h3>💰 Currency</h3>
        <div style={{ display: 'flex', gap: '8px' }}>
          <div style={{ flex: 1 }}>
            <label className="form-label">Symbol</label>
            <input type="text" value={currSym} onChange={e => setCurrSym(e.target.value)} placeholder="₹" maxLength={3} />
          </div>
          <div style={{ flex: 2 }}>
            <label className="form-label">Name</label>
            <input type="text" value={currName} onChange={e => setCurrName(e.target.value)} placeholder="INR" maxLength={5} />
          </div>
        </div>
      </div>

      <button className="btn btn-primary" onClick={save} style={{ marginBottom: '16px' }}>
        💾 Save Settings
      </button>

      <div className="settings-block">
        <h3>🗄️ Data</h3>
        <button className="btn btn-secondary btn-sm mb-8" onClick={exportAll}>📤 Export All Data (JSON)</button>
        <br />
        <button className="btn btn-secondary btn-sm" onClick={() => document.getElementById('import-file').click()}>
          📥 Import Data (JSON)
        </button>
        <input type="file" id="import-file" accept=".json" style={{ display: 'none' }} onChange={handleImport} />
      </div>

      <div className="card" style={{ marginTop: '12px', textAlign: 'center' }}>
        <div style={{ fontSize: '1.5rem', marginBottom: '6px' }}>💑</div>
        <div style={{ fontWeight: 700, marginBottom: '4px' }}>Couple Expense Manager</div>
        <div className="text-muted">React + Vite + MongoDB · Hosted on Railway</div>
      </div>
    </>
  );
}

function PartnerForm({ label, name, onNameChange, emoji, onEmojiChange, color, onColorChange }) {
  const [showEmoji, setShowEmoji] = useState(false);
  const [showColor, setShowColor] = useState(false);

  return (
    <div className="partner-setting">
      <div className="p-avatar" style={{ background: color }}>{emoji}</div>
      <div className="p-setting-info" style={{ flex: 1 }}>
        <label className="form-label">{label}</label>
        <input type="text" value={name} onChange={e => onNameChange(e.target.value)} placeholder={label} style={{ marginBottom: '4px' }} />

        <CollapsiblePicker
          preview={emoji}
          label="Emoji"
          open={showEmoji}
          onToggle={() => setShowEmoji(o => !o)}
        >
          <div className="emoji-picker">
            {P_EMOJIS.map(e => (
              <span key={e} className={`emoji-opt ${e === emoji ? 'selected' : ''}`} onClick={() => onEmojiChange(e)}>{e}</span>
            ))}
          </div>
        </CollapsiblePicker>

        <CollapsiblePicker
          preview={<span style={{ width: 16, height: 16, borderRadius: '50%', background: color, display: 'inline-block', border: '2px solid rgba(0,0,0,0.1)' }} />}
          label="Color"
          open={showColor}
          onToggle={() => setShowColor(o => !o)}
        >
          <div className="color-dots">
            {P_COLORS.map(c => (
              <div key={c} className={`color-dot ${c === color ? 'selected' : ''}`} style={{ background: c }} onClick={() => onColorChange(c)} />
            ))}
          </div>
        </CollapsiblePicker>
      </div>
    </div>
  );
}
