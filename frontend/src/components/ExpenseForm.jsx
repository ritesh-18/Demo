import { PlusCircle, RefreshCw } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { CATEGORIES } from '../constants/categories';

const today = () => new Date().toISOString().slice(0, 10);

function newKey() {
  return window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const emptyForm = () => ({
  amount: '',
  category: 'Food & Dining',
  description: '',
  date: today()
});

export function ExpenseForm({ onSubmit, submitting }) {
  const [form, setForm] = useState(emptyForm);
  const [customCategory, setCustomCategory] = useState('');
  const [localError, setLocalError] = useState('');
  const [success, setSuccess] = useState('');
  const idempotencyKey = useRef(newKey());

  const finalCategory = useMemo(() => {
    return form.category === 'Custom' ? customCategory.trim() : form.category;
  }, [customCategory, form.category]);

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
          <select
            value={form.category}
            onChange={(event) => updateField('category', event.target.value)}
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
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
