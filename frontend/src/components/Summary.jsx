import { RefreshCw, WalletCards } from 'lucide-react';
import { CATEGORY_COLORS } from '../constants/categories';
import { formatMoney } from './ExpenseList';

export function Summary({ total, count, categoryTotals, error, refresh }) {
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
