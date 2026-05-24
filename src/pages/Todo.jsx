import { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { showToast } from '../App.jsx';

const today = () => new Date().toISOString().slice(0, 10);

export default function Todo() {
  const { todos, addTodo, updateTodo, deleteTodo, toggleTodo } = useApp();
  const [showForm, setShowForm]   = useState(false);
  const [editItem, setEditItem]   = useState(null);   // null = adding new
  const [date,     setDate]       = useState(today());
  const [note,     setNote]       = useState('');

  const todayStr = today();

  const openAdd = () => {
    setEditItem(null);
    setDate(todayStr);
    setNote('');
    setShowForm(true);
  };

  const openEdit = (t) => {
    setEditItem(t);
    setDate(t.date);
    setNote(t.note);
    setShowForm(true);
  };

  const handleSubmit = async () => {
    if (!note.trim()) { showToast('Add a note'); return; }
    if (!date)        { showToast('Pick a date'); return; }
    if (editItem) {
      await updateTodo(editItem.id, { date, note: note.trim() });
      showToast('Updated ✅');
    } else {
      await addTodo({ date, note: note.trim() });
      showToast('Added ✅');
    }
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this reminder?')) return;
    await deleteTodo(id);
    showToast('Deleted');
  };

  // Split into pending (undone) and done, each sorted by date ascending
  const pending = todos.filter(t => !t.done).sort((a, b) => a.date.localeCompare(b.date));
  const done    = todos.filter(t =>  t.done).sort((a, b) => b.date.localeCompare(a.date));

  const fmtDate = (d) => {
    const dt = new Date(d + 'T00:00:00');
    return dt.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  };

  const isOverdue = (d) => !d.done && d.date < todayStr;
  const isDueToday = (d) => !d.done && d.date === todayStr;

  return (
    <>
      {/* Add button */}
      <button className="btn btn-primary" style={{ marginBottom: '14px', width: '100%' }} onClick={openAdd}>
        + Add Reminder
      </button>

      {/* Inline form */}
      {showForm && (
        <div className="card" style={{ marginBottom: '14px', border: '1.5px solid var(--accent)' }}>
          <div className="card-title">{editItem ? '✏️ Edit Reminder' : '📝 New Reminder'}</div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Note</label>
            <textarea
              rows={3}
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="What do you need to remember?"
              style={{ width: '100%', resize: 'vertical', padding: '8px 10px', borderRadius: '10px', border: '1.5px solid var(--border)', fontSize: '0.9rem', fontFamily: 'inherit' }}
            />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSubmit}>
              {editItem ? '✅ Update' : '+ Add'}
            </button>
            <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Pending todos */}
      {pending.length === 0 && done.length === 0 && (
        <div className="empty-state">
          <div className="big">📝</div>
          <p>No reminders yet. Tap + Add Reminder to get started!</p>
        </div>
      )}

      {pending.length > 0 && (
        <div className="card" style={{ marginBottom: '12px' }}>
          <div className="card-title">📌 Pending ({pending.length})</div>
          {pending.map(t => (
            <TodoRow
              key={t.id} todo={t}
              overdue={isOverdue(t)} dueToday={isDueToday(t)}
              fmtDate={fmtDate}
              onToggle={() => toggleTodo(t.id)}
              onEdit={() => openEdit(t)}
              onDelete={() => handleDelete(t.id)}
            />
          ))}
        </div>
      )}

      {/* Done todos */}
      {done.length > 0 && (
        <div className="card">
          <div className="card-title" style={{ color: 'var(--muted)' }}>✅ Done ({done.length})</div>
          {done.map(t => (
            <TodoRow
              key={t.id} todo={t}
              overdue={false} dueToday={false}
              fmtDate={fmtDate}
              onToggle={() => toggleTodo(t.id)}
              onEdit={() => openEdit(t)}
              onDelete={() => handleDelete(t.id)}
            />
          ))}
        </div>
      )}
    </>
  );
}

function TodoRow({ todo, overdue, dueToday, fmtDate, onToggle, onEdit, onDelete }) {
  const tagColor  = overdue ? 'var(--danger)' : dueToday ? 'var(--warning)' : 'var(--accent)';
  const tagLabel  = overdue ? '⚠️ Overdue' : dueToday ? '📅 Today' : null;

  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: '10px',
      padding: '10px 0',
      borderBottom: '1px solid var(--border)',
    }}>
      {/* Checkbox */}
      <div
        onClick={onToggle}
        style={{
          width: 22, height: 22, borderRadius: '6px', flexShrink: 0, marginTop: '2px',
          border: `2px solid ${todo.done ? 'var(--success)' : 'var(--border)'}`,
          background: todo.done ? 'var(--success)' : '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', color: '#fff', fontSize: '0.75rem',
        }}
      >
        {todo.done && '✓'}
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: '0.9rem', fontWeight: 600,
          color: todo.done ? 'var(--muted)' : 'var(--text)',
          textDecoration: todo.done ? 'line-through' : 'none',
          wordBreak: 'break-word',
        }}>
          {todo.note}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{fmtDate(todo.date)}</span>
          {tagLabel && (
            <span style={{ fontSize: '0.65rem', fontWeight: 700, color: tagColor, background: tagColor + '18', padding: '1px 6px', borderRadius: '99px' }}>
              {tagLabel}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
        {!todo.done && <button className="btn-icon" onClick={onEdit} title="Edit">✏️</button>}
        <button className="btn-icon danger" onClick={onDelete} title="Delete">🗑️</button>
      </div>
    </div>
  );
}
