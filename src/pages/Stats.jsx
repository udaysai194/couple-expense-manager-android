import { useState } from 'react';
import { useApp } from '../AppContext.jsx';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const MONTHS      = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONTHS_FULL = ['January','February','March','April','May','June','July','August','September','October','November','December'];

// Returns { from, to } for the given month/year
function monthRange(month, year) {
  const m    = String(month + 1).padStart(2, '0');
  const last = new Date(year, month + 1, 0).getDate();
  return { from: `${year}-${m}-01`, to: `${year}-${m}-${String(last).padStart(2, '0')}` };
}

export default function Stats({ goToLog }) {
  const [tab, setTab] = useState('monthly');
  const now = new Date();
  const [statMonth, setStatMonth] = useState(now.getMonth());
  const [statYear,  setStatYear]  = useState(now.getFullYear());
  const [yearNav,   setYearNav]   = useState(now.getFullYear());

  const changeMonth = (dir) => {
    setStatMonth(m => {
      const next = m + dir;
      if (next < 0)  { setStatYear(y => y - 1); return 11; }
      if (next > 11) { setStatYear(y => y + 1); return 0; }
      return next;
    });
  };

  return (
    <>
      <div className="stat-tabs">
        <button className={`stat-tab ${tab === 'monthly' ? 'active' : ''}`} onClick={() => setTab('monthly')}>📅 Monthly</button>
        <button className={`stat-tab ${tab === 'yearly'  ? 'active' : ''}`} onClick={() => setTab('yearly')}>📆 Yearly</button>
      </div>

      {tab === 'monthly' && (
        <MonthlyStats month={statMonth} year={statYear} onChangeMonth={changeMonth} goToLog={goToLog} />
      )}
      {tab === 'yearly' && (
        <YearlyStats year={yearNav} onChangeYear={d => setYearNav(y => y + d)}
          onJumpMonth={(m, y) => { setStatMonth(m); setStatYear(y); setTab('monthly'); }}
        />
      )}
    </>
  );
}

// ─── Monthly ────────────────────────────────────────────────────────────────
function MonthlyStats({ month, year, onChangeMonth, goToLog }) {
  const { expenses, credits, expCats, incCats, settings, fmt } = useApp();
  const range = monthRange(month, year);

  const monthExp = expenses.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === month && d.getFullYear() === year;
  });
  const monthCrd = credits.filter(c => {
    const d = new Date(c.date);
    return d.getMonth() === month && d.getFullYear() === year;
  });

  const totalExp = monthExp.reduce((s, e) => s + e.amount, 0);
  const totalCrd = monthCrd.reduce((s, c) => s + c.amount, 0);
  const netBal   = totalCrd - totalExp;
  const p1Total  = monthExp.filter(e => e.person === 1).reduce((s, e) => s + e.amount, 0);
  const p2Total  = monthExp.filter(e => e.person === 2).reduce((s, e) => s + e.amount, 0);

  // Category pie data (includes per-partner breakdown)
  const catPie = expCats.map(c => ({
    catId: c.id,
    name:  c.emoji + ' ' + c.name,
    value: monthExp.filter(e => e.categoryId === c.id).reduce((s, e) => s + e.amount, 0),
    p1:    monthExp.filter(e => e.categoryId === c.id && e.person === 1).reduce((s, e) => s + e.amount, 0),
    p2:    monthExp.filter(e => e.categoryId === c.id && e.person === 2).reduce((s, e) => s + e.amount, 0),
    color: c.color,
  })).filter(x => x.value > 0);

  // Income breakdown
  const incPie = incCats.map(c => ({
    name: c.emoji + ' ' + c.name,
    value: monthCrd.filter(cr => cr.categoryId === c.id).reduce((s, cr) => s + cr.amount, 0),
    color: c.color,
  })).filter(x => x.value > 0);

  return (
    <>
      <div className="month-nav">
        <button className="month-nav-btn" onClick={() => onChangeMonth(-1)}>◀</button>
        <span className="month-nav-label">{MONTHS_FULL[month]} {year}</span>
        <button className="month-nav-btn" onClick={() => onChangeMonth(1)}>▶</button>
      </div>

      {/* Summary boxes */}
      <div className="two-col" style={{ marginBottom: '10px' }}>
        <div className="stat-box">
          <div className="sv">{fmt(totalExp)}</div>
          <div className="sl">Total Spent</div>
        </div>
        <div className="stat-box income-box">
          <div className="sv">{fmt(totalCrd)}</div>
          <div className="sl">Total Credits</div>
        </div>
      </div>

      <div className="two-col" style={{ marginBottom: '10px' }}>
        <div className="stat-box" style={{ background: netBal >= 0 ? 'var(--success-light)' : 'var(--danger-light)' }}>
          <div className="sv" style={{ color: netBal >= 0 ? 'var(--success)' : 'var(--danger)' }}>
            {netBal >= 0 ? '+' : ''}{fmt(netBal)}
          </div>
          <div className="sl">Net Balance</div>
        </div>
        <div className="stat-box">
          <div className="sv">{monthExp.length}</div>
          <div className="sl">Transactions</div>
        </div>
      </div>

      {/* Partner split */}
      <div className="two-col" style={{ marginBottom: '10px' }}>
        <div className="partner-card p1" style={{ cursor: 'pointer' }} onClick={() => goToLog({ person: 1, ...range })}>
          <div className="pc-name">{settings.p1.emoji} {settings.p1.name}</div>
          <div className="pc-amount">{fmt(p1Total)}</div>
          <div className="pc-sub">{totalExp ? Math.round(p1Total / totalExp * 100) : 0}% · tap to view</div>
        </div>
        <div className="partner-card p2" style={{ cursor: 'pointer' }} onClick={() => goToLog({ person: 2, ...range })}>
          <div className="pc-name">{settings.p2.emoji} {settings.p2.name}</div>
          <div className="pc-amount">{fmt(p2Total)}</div>
          <div className="pc-sub">{totalExp ? Math.round(p2Total / totalExp * 100) : 0}% · tap to view</div>
        </div>
      </div>

      {/* Expense by category pie */}
      {catPie.length > 0 && (
        <div className="card">
          <div className="card-title">🗂️ Expenses by Category</div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={catPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {catPie.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip formatter={v => fmt(v)} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {/* Breakdown list */}
          {catPie.sort((a, b) => b.value - a.value).map((x, i) => {
            const totalPct = totalExp ? (x.value / totalExp * 100) : 0;
            const p1Pct = x.value > 0 ? Math.min(totalPct, (x.p1 / totalExp) * 100) : 0;
            const p2Pct = x.value > 0 ? Math.min(totalPct - p1Pct, (x.p2 / totalExp) * 100) : 0;
            return (
              <div key={i} className="budget-item">
                <div className="budget-row" style={{ cursor: 'pointer' }} onClick={() => goToLog({ categoryId: x.catId, ...range })}>
                  <div className="budget-label">{x.name}</div>
                  <div style={{ fontWeight: 700 }}>{fmt(x.value)}</div>
                </div>
                <div className="budget-bar-bg" style={{ cursor: 'pointer' }} onClick={() => goToLog({ categoryId: x.catId, ...range })}>
                  <div style={{ display: 'flex', height: '100%', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{ width: `${p1Pct}%`, background: x.color, transition: 'width 0.3s' }} />
                    <div style={{ width: `${p2Pct}%`, background: x.color + 'AA', transition: 'width 0.3s' }} />
                  </div>
                </div>
                {(x.p1 > 0 || x.p2 > 0) && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', marginTop: '3px' }}>
                    <span style={{ color: settings.p1.color, fontWeight: 600, cursor: 'pointer' }}
                      onClick={() => goToLog({ person: 1, categoryId: x.catId, ...range })}>
                      ● {settings.p1.name} {fmt(x.p1)}
                    </span>
                    <span style={{ color: settings.p2.color, fontWeight: 600, cursor: 'pointer' }}
                      onClick={() => goToLog({ person: 2, categoryId: x.catId, ...range })}>
                      {settings.p2.name} {fmt(x.p2)} ●
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Income breakdown */}
      {incPie.length > 0 && (
        <div className="card">
          <div className="card-title">💰 Credits by Type</div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={incPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {incPie.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip formatter={v => fmt(v)} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </>
  );
}

// ─── Yearly ──────────────────────────────────────────────────────────────────
function YearlyStats({ year, onChangeYear, onJumpMonth }) {
  const { expenses, credits, fmt } = useApp();

  const yearExp = expenses.filter(e => new Date(e.date).getFullYear() === year);
  const yearCrd = credits.filter(c => new Date(c.date).getFullYear() === year);

  const monthTotals = MONTHS.map((m, i) => ({
    month: m,
    expense: yearExp.filter(e => new Date(e.date).getMonth() === i).reduce((s, e) => s + e.amount, 0),
    credit:  yearCrd.filter(c => new Date(c.date).getMonth() === i).reduce((s, c) => s + c.amount, 0),
  }));

  const totalExp = yearExp.reduce((s, e) => s + e.amount, 0);
  const totalCrd = yearCrd.reduce((s, c) => s + c.amount, 0);
  const nonZero  = monthTotals.filter(m => m.expense > 0).length;
  const avgExp   = nonZero > 0 ? totalExp / nonZero : 0;

  return (
    <>
      <div className="month-nav">
        <button className="month-nav-btn" onClick={() => onChangeYear(-1)}>◀</button>
        <span className="month-nav-label">{year}</span>
        <button className="month-nav-btn" onClick={() => onChangeYear(1)}>▶</button>
      </div>

      <div className="two-col" style={{ marginBottom: '10px' }}>
        <div className="stat-box">
          <div className="sv">{fmt(totalExp)}</div>
          <div className="sl">Year Total (Exp)</div>
        </div>
        <div className="stat-box income-box">
          <div className="sv">{fmt(totalCrd)}</div>
          <div className="sl">Year Total (Credits)</div>
        </div>
      </div>
      <div className="two-col" style={{ marginBottom: '10px' }}>
        <div className="stat-box">
          <div className="sv">{fmt(avgExp)}</div>
          <div className="sl">Monthly Avg (Exp)</div>
        </div>
        <div className="stat-box" style={{ background: (totalCrd - totalExp) >= 0 ? 'var(--success-light)' : 'var(--danger-light)' }}>
          <div className="sv" style={{ color: (totalCrd - totalExp) >= 0 ? 'var(--success)' : 'var(--danger)' }}>
            {(totalCrd - totalExp) >= 0 ? '+' : ''}{fmt(totalCrd - totalExp)}
          </div>
          <div className="sl">Net Year Balance</div>
        </div>
      </div>

      {/* Yearly bar chart */}
      <div className="card">
        <div className="card-title">📊 Monthly Breakdown</div>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthTotals} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <XAxis dataKey="month" tick={{ fontSize: 10 }} tickLine={false} />
              <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v, n) => [fmt(v), n === 'expense' ? 'Expenses' : 'Credits']} />
              <Bar dataKey="expense" fill="#7c3aed88" radius={[3,3,0,0]} name="expense" />
              <Bar dataKey="credit"  fill="#10b98188" radius={[3,3,0,0]} name="credit" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Month grid */}
      <div className="card">
        <div className="card-title">🗓️ Month-by-Month (tap to explore)</div>
        <div className="year-grid">
          {MONTHS.map((m, i) => (
            <div key={i} className="ym-cell" onClick={() => onJumpMonth(i, year)}>
              <div className="ym-m">{m}</div>
              <div className="ym-v" style={{ color: monthTotals[i].expense > 0 ? 'var(--accent)' : 'var(--muted)' }}>
                {monthTotals[i].expense > 0 ? fmt(monthTotals[i].expense) : '—'}
              </div>
              {monthTotals[i].credit > 0 && (
                <div style={{ fontSize: '0.62rem', color: 'var(--success)', fontWeight: 600 }}>
                  +{fmt(monthTotals[i].credit)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
