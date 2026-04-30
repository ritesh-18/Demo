import { useCallback, useEffect, useMemo, useState } from 'react';
import { createExpense, fetchExpenses } from '../services/api';

export function useExpenses() {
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
