import { ListChecks, PlusCircle, WalletCards } from 'lucide-react';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { Summary } from './components/Summary';
import { useExpenses } from './hooks/useExpenses';

export default function App() {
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
