'use client';

import { ArrowDownUp, CalendarDays, ListChecks, PlusCircle, ReceiptText, RefreshCw, WalletCards } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORY_COLORS, CATEGORIES } from '../constants/categories';
import { createExpense, fetchExpenses } from '../lib/api';

const today = () => new Date().toISOString().slice(0, 10);

function newKey() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const emptyForm = () => ({
  amount: '',
  category: 'Food & Dining',
  description: '',
  date: today()
});

const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2
});

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric'
});

function formatMoney(value) {
  return currencyFormatter.format(Number(value || 0));
}

function getDateParts(value) {
  const date = new Date(`${value}T00:00:00`);
  return {
    day: new Intl.DateTimeFormat('en-IN', { day: '2-digit' }).format(date),
    month: new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date),
    year: new Intl.DateTimeFormat('en-IN', { year: 'numeric' }).format(date),
    full: dateFormatter.format(date)
  };
}

function useExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [filters, setFilters] = useState({ category: 'all', sort: 'date_desc' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [refreshIndex, setRefreshIndex] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadExpenses() {
      setLoading(true);
      setError('');

      try {
        const data = await fetchExpenses(filters);
        if (active) {
          setExpenses(data.expenses);
        }
      } catch (loadError) {
        if (active) {
          setError(loadError.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadExpenses();

    return () => {
      active = false;
    };
  }, [filters, refreshIndex]);

  const addExpense = useCallback(async (payload) => {
    setSubmitting(true);
    setError('');

    try {
      const result = await createExpense(payload);
      setRefreshIndex((current) => current + 1);
      return result;
    } catch (submitError) {
      setError(submitError.message);
      throw submitError;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const total = useMemo(
    () => expenses.reduce((sum, expense) => sum + Number(expense.amount), 0),
    [expenses]
  );

  const categoryTotals = useMemo(() => {
    const totals = new Map();

    for (const expense of expenses) {
      totals.set(expense.category, (totals.get(expense.category) || 0) + Number(expense.amount));
    }

    return Array.from(totals.entries())
      .map(([category, amount]) => ({
        category,
        amount,
        percent: total > 0 ? Math.round((amount / total) * 100) : 0
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenses, total]);

  return {
    expenses,
    filters,
    setFilters,
    loading,
    submitting,
    error,
    total,
    categoryTotals,
    addExpense,
    refresh: () => setRefreshIndex((current) => current + 1)
  };
}

function Summary({ total, count, categoryTotals, error, refresh }) {
  return (
    <section className="summary-stack">
      <div className="hero-card">
        <div>
          <span className="eyebrow">Visible spend</span>
          <h1>{formatMoney(total)}</h1>
          <p>{count} recorded {count === 1 ? 'expense' : 'expenses'}</p>
        </div>
        <div className="wallet-mark" aria-hidden="true">
          <WalletCards size={34} />
        </div>
      </div>

      {error && (
        <div className="inline-alert">
          <p>{error}</p>
          <button type="button" onClick={refresh}>
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      )}

      <section className="panel breakdown-panel" aria-labelledby="breakdown-title">
        <div className="panel-heading">
          <span className="eyebrow">Pattern</span>
          <h2 id="breakdown-title">Category mix</h2>
        </div>

        <div className="breakdown-list">
          {categoryTotals.length === 0 && <p className="muted">No spending pattern yet.</p>}
          {categoryTotals.map((item) => (
            <div className="breakdown-item" key={item.category}>
              <div className="breakdown-meta">
                <span
                  className="dot"
                  style={{ backgroundColor: CATEGORY_COLORS[item.category] || '#495057' }}
                />
                <span>{item.category}</span>
                <strong>{formatMoney(item.amount)}</strong>
              </div>
              <div className="meter" aria-label={`${item.category} ${item.percent}%`}>
                <span
                  style={{
                    width: `${item.percent}%`,
                    backgroundColor: CATEGORY_COLORS[item.category] || '#495057'
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}

function ExpenseForm({ onSubmit, submitting }) {
  const [form, setForm] = useState(emptyForm);
  const [customCategory, setCustomCategory] = useState('');
  const [localError, setLocalError] = useState('');
  const [success, setSuccess] = useState('');
  const idempotencyKey = useRef(newKey());

  const finalCategory = useMemo(
    () => (form.category === 'Custom' ? customCategory.trim() : form.category),
    [customCategory, form.category]
  );

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setLocalError('');
    setSuccess('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLocalError('');
    setSuccess('');

    if (!Number.isFinite(Number(form.amount)) || Number(form.amount) <= 0) {
      setLocalError('Enter a positive amount.');
      return;
    }

    if (!finalCategory) {
      setLocalError('Choose or enter a category.');
      return;
    }

    try {
      await onSubmit({
        amount: Number(form.amount).toFixed(2),
        category: finalCategory,
        description: form.description,
        date: form.date,
        idempotencyKey: idempotencyKey.current
      });

      setForm(emptyForm());
      setCustomCategory('');
      idempotencyKey.current = newKey();
      setSuccess('Expense added.');
    } catch (error) {
      setLocalError(error.message);
    }
  }

  return (
    <section className="panel entry-panel" aria-labelledby="entry-title">
      <div className="panel-heading">
        <span className="eyebrow">New entry</span>
        <h2 id="entry-title">Record an expense</h2>
      </div>

      <form onSubmit={handleSubmit} className="expense-form">
        <label>
          Amount
          <div className="money-input">
            <span>₹</span>
            <input
              inputMode="decimal"
              min="0"
              step="0.01"
              type="number"
              value={form.amount}
              onChange={(event) => updateField('amount', event.target.value)}
              placeholder="0.00"
              required
            />
          </div>
        </label>

        <label>
          Category
          <select value={form.category} onChange={(event) => updateField('category', event.target.value)}>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>{category}</option>
            ))}
            <option value="Custom">Custom</option>
          </select>
        </label>

        {form.category === 'Custom' && (
          <label>
            Custom category
            <input
              type="text"
              value={customCategory}
              onChange={(event) => setCustomCategory(event.target.value)}
              placeholder="e.g. Pet care"
            />
          </label>
        )}

        <label>
          Description
          <input
            type="text"
            value={form.description}
            onChange={(event) => updateField('description', event.target.value)}
            placeholder="Coffee, metro pass, books..."
          />
        </label>

        <label>
          Date
          <input
            type="date"
            value={form.date}
            onChange={(event) => updateField('date', event.target.value)}
            required
          />
        </label>

        {(localError || success) && (
          <p className={localError ? 'form-message error' : 'form-message success'}>
            {localError || success}
          </p>
        )}

        <button type="submit" className="primary-button" disabled={submitting}>
          {submitting ? <RefreshCw size={18} className="spin" /> : <PlusCircle size={18} />}
          {submitting ? 'Saving' : 'Add expense'}
        </button>
      </form>
    </section>
  );
}

function ExpenseList({ expenses, filters, setFilters, loading }) {
  const categories = Array.from(new Set([...CATEGORIES, ...expenses.map((expense) => expense.category)]));

  return (
    <section className="panel list-panel" aria-labelledby="ledger-title">
      <div className="list-toolbar">
        <div>
          <span className="eyebrow">Ledger</span>
          <h2 id="ledger-title">Transactions</h2>
        </div>

        <div className="filters">
          <label>
            <ReceiptText size={16} />
            <select
              value={filters.category}
              onChange={(event) => setFilters((current) => ({ ...current, category: event.target.value }))}
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </label>

          <label>
            <ArrowDownUp size={16} />
            <select
              value={filters.sort}
              onChange={(event) => setFilters((current) => ({ ...current, sort: event.target.value }))}
            >
              <option value="date_desc">Newest first</option>
              <option value="date_asc">Oldest first</option>
              <option value="amount_desc">Highest amount</option>
              <option value="amount_asc">Lowest amount</option>
            </select>
          </label>
        </div>
      </div>

      <div className="expense-list">
        {loading && <p className="empty-state">Loading expenses...</p>}

        {!loading && expenses.length === 0 && (
          <div className="empty-state">
            <CalendarDays size={28} />
            <p>No expenses yet. Add your first entry to begin the ledger.</p>
          </div>
        )}

        {!loading && expenses.map((expense) => {
          const dateParts = getDateParts(expense.date);

          return (
            <article className="expense-row" key={expense.id}>
              <time className="date-card" dateTime={expense.date} aria-label={dateParts.full}>
                <span className="date-month">{dateParts.month}</span>
                <strong>{dateParts.day}</strong>
                <span className="date-year">{dateParts.year}</span>
              </time>

              <div className="expense-copy">
                <h3>{expense.description || expense.category}</h3>
                <span
                  className="category-pill"
                  style={{ '--pill-color': CATEGORY_COLORS[expense.category] || '#495057' }}
                >
                  {expense.category}
                </span>
              </div>

              <div className="amount-block">
                <span>Spent</span>
                <strong>{formatMoney(expense.amount)}</strong>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default function Home() {
  const {
    expenses,
    filters,
    setFilters,
    loading,
    submitting,
    error,
    total,
    categoryTotals,
    addExpense,
    refresh
  } = useExpenses();

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <span className="eyebrow">Personal finance</span>
          <h1>Expense Ledger</h1>
        </div>
        <p>Track daily spending with a calm, precise record.</p>
      </header>

      <div className="dashboard-grid">
        <aside className="left-column">
          <div id="summary">
            <Summary
              total={total}
              count={expenses.length}
              categoryTotals={categoryTotals}
              error={error}
              refresh={refresh}
            />
          </div>
          <div id="add-expense">
            <ExpenseForm onSubmit={addExpense} submitting={submitting} />
          </div>
        </aside>

        <div id="transactions">
          <ExpenseList
            expenses={expenses}
            filters={filters}
            setFilters={setFilters}
            loading={loading}
          />
        </div>
      </div>

      <nav className="mobile-menu" aria-label="Mobile menu">
        <a href="#summary">
          <WalletCards size={18} />
          Summary
        </a>
        <a href="#add-expense">
          <PlusCircle size={18} />
          Add
        </a>
        <a href="#transactions">
          <ListChecks size={18} />
          Expenses
        </a>
      </nav>
    </main>
  );
}
