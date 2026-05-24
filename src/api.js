// ── Central API service layer ─────────────────────────────────────────────────
// Points to the Railway-deployed backend

const BASE = 'https://couple-expense-manager-production.up.railway.app/api';

async function req(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `API ${method} ${path} failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  // ── Settings ────────────────────────────────────────────────────────────
  getSettings:    ()        => req('GET',  '/settings'),
  updateSettings: (data)    => req('PUT',  '/settings', data),

  // ── Expense categories ───────────────────────────────────────────────────
  getExpCats:    ()         => req('GET',    '/expense-categories'),
  addExpCat:     (data)     => req('POST',   '/expense-categories', data),
  updateExpCat:  (id, data) => req('PUT',    `/expense-categories/${id}`, data),
  deleteExpCat:  (id)       => req('DELETE', `/expense-categories/${id}`),

  // ── Income categories ────────────────────────────────────────────────────
  getIncCats:    ()         => req('GET',    '/income-categories'),
  addIncCat:     (data)     => req('POST',   '/income-categories', data),
  updateIncCat:  (id, data) => req('PUT',    `/income-categories/${id}`, data),
  deleteIncCat:  (id)       => req('DELETE', `/income-categories/${id}`),

  // ── Expenses ─────────────────────────────────────────────────────────────
  getExpenses:   ()         => req('GET',    '/expenses'),
  addExpense:    (data)     => req('POST',   '/expenses', data),
  updateExpense: (id, data) => req('PUT',    `/expenses/${id}`, data),
  deleteExpense: (id)       => req('DELETE', `/expenses/${id}`),

  // ── Credits ──────────────────────────────────────────────────────────────
  getCredits:    ()         => req('GET',    '/credits'),
  addCredit:     (data)     => req('POST',   '/credits', data),
  updateCredit:  (id, data) => req('PUT',    `/credits/${id}`, data),
  deleteCredit:  (id)       => req('DELETE', `/credits/${id}`),

  // ── Recurring ────────────────────────────────────────────────────────────
  getRecurring:    ()         => req('GET',    '/recurring'),
  addRecurring:    (data)     => req('POST',   '/recurring', data),
  updateRecurring: (id, data) => req('PUT',    `/recurring/${id}`, data),
  deleteRecurring: (id)       => req('DELETE', `/recurring/${id}`),
  applyRecurring:  ()         => req('POST',   '/recurring/apply'),

  // ── Todos ────────────────────────────────────────────────────────────────
  getTodos:    ()         => req('GET',    '/todos'),
  addTodo:     (data)     => req('POST',   '/todos', data),
  updateTodo:  (id, data) => req('PUT',    `/todos/${id}`, data),
  deleteTodo:  (id)       => req('DELETE', `/todos/${id}`),
};
