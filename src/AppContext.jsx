import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from './api.js';

// Fallback defaults shown while loading
export const DEFAULT_SETTINGS = {
  p1: { name: 'Uday',    emoji: '💕', color: '#e84393' },
  p2: { name: 'My Love', emoji: '💙', color: '#3b82f6' },
  currency: { symbol: '₹', name: 'INR' },
};

const AppContext = createContext(null);
export function useApp() { return useContext(AppContext); }

export function AppProvider({ children }) {
  const [settings,  setSettings]  = useState(DEFAULT_SETTINGS);
  const [expCats,   setExpCats]   = useState([]);
  const [incCats,   setIncCats]   = useState([]);
  const [expenses,  setExpenses]  = useState([]);
  const [credits,   setCredits]   = useState([]);
  const [recurring, setRecurring] = useState([]);
  const [todos,     setTodos]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);

  // ── Bootstrap: fetch all data on mount ──────────────────────────────────
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        // Fetch reference data in parallel
        const [s, ec, ic, cr, rec, td] = await Promise.all([
          api.getSettings(),
          api.getExpCats(),
          api.getIncCats(),
          api.getCredits(),
          api.getRecurring(),
          api.getTodos(),
        ]);
        setSettings(s);
        setExpCats(ec);
        setIncCats(ic);
        setCredits(cr);
        setRecurring(rec);
        setTodos(td);

        // Auto-apply recurring templates for this month, then load expenses
        await api.applyRecurring();
        const exps = await api.getExpenses();
        setExpenses(exps);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // ── Currency formatter (reliable Indian comma style: 1,00,000) ──────────
  const fmt = useCallback((n) => {
    const num = Number(n || 0);
    const neg = num < 0;
    const abs = Math.abs(num);
    // Split integer and decimal parts
    const intStr = Math.floor(abs).toString();
    const dec    = abs % 1 > 0 ? '.' + (abs - Math.floor(abs)).toFixed(2).slice(2) : '';
    // Indian grouping: last 3 digits, then groups of 2
    let formatted;
    if (intStr.length <= 3) {
      formatted = intStr;
    } else {
      const last3 = intStr.slice(-3);
      const rest  = intStr.slice(0, -3);
      formatted   = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3;
    }
    return (neg ? '-' : '') + settings.currency.symbol + formatted + dec;
  }, [settings.currency.symbol]);

  // ── Person helper ────────────────────────────────────────────────────────
  const person = useCallback((n) => n === 1 ? settings.p1 : settings.p2, [settings]);

  // ── Settings ─────────────────────────────────────────────────────────────
  const updateSettings = useCallback(async (patch) => {
    const updated = await api.updateSettings(patch);
    setSettings(updated);
  }, []);

  // ── Expense categories ───────────────────────────────────────────────────
  const addExpCat = useCallback(async (data) => {
    const cat = await api.addExpCat(data);
    setExpCats(prev => [...prev, cat]);
  }, []);

  const updateExpCat = useCallback(async (id, data) => {
    const cat = await api.updateExpCat(id, data);
    setExpCats(prev => prev.map(c => c.id === id ? cat : c));
  }, []);

  const deleteExpCat = useCallback(async (id) => {
    await api.deleteExpCat(id);
    setExpCats(prev => prev.filter(c => c.id !== id));
  }, []);

  // ── Income categories ────────────────────────────────────────────────────
  const addIncCat = useCallback(async (data) => {
    const cat = await api.addIncCat(data);
    setIncCats(prev => [...prev, cat]);
  }, []);

  const updateIncCat = useCallback(async (id, data) => {
    const cat = await api.updateIncCat(id, data);
    setIncCats(prev => prev.map(c => c.id === id ? cat : c));
  }, []);

  const deleteIncCat = useCallback(async (id) => {
    await api.deleteIncCat(id);
    setIncCats(prev => prev.filter(c => c.id !== id));
  }, []);

  // ── Expenses ─────────────────────────────────────────────────────────────
  const addExpense = useCallback(async (data) => {
    const exp = await api.addExpense(data);
    setExpenses(prev => [exp, ...prev]);
    return exp;
  }, []);

  const updateExpense = useCallback(async (id, data) => {
    const exp = await api.updateExpense(id, data);
    setExpenses(prev => prev.map(e => e.id === id ? exp : e));
  }, []);

  const deleteExpense = useCallback(async (id) => {
    await api.deleteExpense(id);
    setExpenses(prev => prev.filter(e => e.id !== id));
  }, []);

  // ── Credits ──────────────────────────────────────────────────────────────
  const addCredit = useCallback(async (data) => {
    const cr = await api.addCredit(data);
    setCredits(prev => [cr, ...prev]);
    return cr;
  }, []);

  const updateCredit = useCallback(async (id, data) => {
    const cr = await api.updateCredit(id, data);
    setCredits(prev => prev.map(c => c.id === id ? cr : c));
  }, []);

  const deleteCredit = useCallback(async (id) => {
    await api.deleteCredit(id);
    setCredits(prev => prev.filter(c => c.id !== id));
  }, []);

  // ── Recurring ────────────────────────────────────────────────────────────
  const addRecurring = useCallback(async (data) => {
    const t = await api.addRecurring(data);
    setRecurring(prev => [...prev, t]);
    return t;
  }, []);

  const updateRecurring = useCallback(async (id, data) => {
    const t = await api.updateRecurring(id, data);
    setRecurring(prev => prev.map(r => r.id === id ? t : r));
  }, []);

  const deleteRecurring = useCallback(async (id) => {
    await api.deleteRecurring(id);
    setRecurring(prev => prev.filter(r => r.id !== id));
  }, []);

  const toggleRecurring = useCallback(async (id) => {
    const t = recurring.find(r => r.id === id);
    if (!t) return;
    const updated = await api.updateRecurring(id, { active: !t.active });
    setRecurring(prev => prev.map(r => r.id === id ? updated : r));
  }, [recurring]);

  // ── Todos ────────────────────────────────────────────────────────────────
  const addTodo = useCallback(async (data) => {
    const todo = await api.addTodo(data);
    setTodos(prev => [...prev, todo]);
  }, []);

  const updateTodo = useCallback(async (id, data) => {
    const todo = await api.updateTodo(id, data);
    setTodos(prev => prev.map(t => t.id === id ? todo : t));
  }, []);

  const deleteTodo = useCallback(async (id) => {
    await api.deleteTodo(id);
    setTodos(prev => prev.filter(t => t.id !== id));
  }, []);

  const toggleTodo = useCallback(async (id) => {
    const t = todos.find(t => t.id === id);
    if (!t) return;
    const updated = await api.updateTodo(id, { done: !t.done });
    setTodos(prev => prev.map(t => t.id === id ? updated : t));
  }, [todos]);

  // ── Month helpers ────────────────────────────────────────────────────────
  const getMonthExpenses = useCallback((month, year) =>
    expenses.filter(e => {
      const d = new Date(e.date);
      return d.getMonth() === month && d.getFullYear() === year;
    }),
  [expenses]);

  const getMonthCredits = useCallback((month, year) =>
    credits.filter(c => {
      const d = new Date(c.date);
      return d.getMonth() === month && d.getFullYear() === year;
    }),
  [credits]);

  // ── Export / Import (JSON file) ──────────────────────────────────────────
  const exportAll = useCallback(() => {
    const data = { settings, expCats, incCats, expenses, credits, recurring, exportedAt: new Date().toISOString() };
    const blob  = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a     = Object.assign(document.createElement('a'), {
      href:     URL.createObjectURL(blob),
      download: `expenses-backup-${new Date().toISOString().slice(0,10)}.json`,
    });
    a.click();
  }, [settings, expCats, incCats, expenses, credits, recurring]);

  const importAll = useCallback(() => {
    // Import from JSON is not yet wired to MongoDB in this version;
    // users should use the export as a backup reference.
    alert('Import is disabled when using MongoDB. Manage your data directly in the app.');
  }, []);

  const clearAll = useCallback(async () => {
    // This only resets in-memory UI state — actual DB deletion would need a server endpoint.
    alert('To clear data, please drop the MongoDB collections from your Atlas dashboard.');
  }, []);

  return (
    <AppContext.Provider value={{
      settings, updateSettings,
      expCats, addExpCat, updateExpCat, deleteExpCat,
      incCats, addIncCat, updateIncCat, deleteIncCat,
      expenses, addExpense, updateExpense, deleteExpense,
      credits,  addCredit,  updateCredit,  deleteCredit,
      recurring, addRecurring, updateRecurring, deleteRecurring, toggleRecurring,
      todos, addTodo, updateTodo, deleteTodo, toggleTodo,
      fmt, person,
      getMonthExpenses, getMonthCredits,
      exportAll, importAll, clearAll,
      loading, error,
    }}>
      {children}
    </AppContext.Provider>
  );
}
