import { ArrowDownUp, CalendarDays, ReceiptText } from 'lucide-react';
import { CATEGORY_COLORS, CATEGORIES } from '../constants/categories';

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

function getDateParts(value) {
  const date = new Date(`${value}T00:00:00`);
  return {
    day: new Intl.DateTimeFormat('en-IN', { day: '2-digit' }).format(date),
    month: new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date),
    year: new Intl.DateTimeFormat('en-IN', { year: 'numeric' }).format(date),
    full: dateFormatter.format(date)
  };
}

export function formatMoney(value) {
  return currencyFormatter.format(Number(value || 0));
}

export function ExpenseList({ expenses, filters, setFilters, loading }) {
  const categories = Array.from(
    new Set([...CATEGORIES, ...expenses.map((expense) => expense.category)])
  );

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
              onChange={(event) =>
                setFilters((current) => ({ ...current, category: event.target.value }))
              }
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label>
            <ArrowDownUp size={16} />
            <select
              value={filters.sort}
              onChange={(event) =>
                setFilters((current) => ({ ...current, sort: event.target.value }))
              }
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

        {!loading &&
          expenses.map((expense) => {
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
