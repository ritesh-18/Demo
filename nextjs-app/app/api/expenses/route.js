import { NextResponse } from 'next/server';
import { supabase } from '../../../lib/supabase';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const ALLOWED_SORTS = new Set(['date_desc', 'date_asc', 'amount_desc', 'amount_asc']);

function normalizeExpense(row) {
  return {
    id: row.id,
    amount: row.amount,
    category: row.category,
    description: row.description ?? '',
    date: row.expense_date,
    idempotencyKey: row.idempotency_key,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function isValidDateOnly(value) {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

function validateExpensePayload(body) {
  const errors = [];
  const amount = Number(body.amount);
  const category = String(body.category ?? '').trim();
  const description = String(body.description ?? '').trim();
  const date = String(body.date ?? '').trim();
  const idempotencyKey = String(body.idempotencyKey ?? body.idempotency_key ?? '').trim();

  if (!Number.isFinite(amount) || amount <= 0) {
    errors.push('Amount must be a positive number.');
  }

  if (!category) {
    errors.push('Category is required.');
  }

  if (!date || !isValidDateOnly(date)) {
    errors.push('Date must be a valid YYYY-MM-DD value.');
  }

  if (!idempotencyKey) {
    errors.push('Idempotency key is required.');
  }

  return {
    errors,
    value: {
      amount: amount.toFixed(2),
      category,
      description: description || null,
      date,
      idempotencyKey
    }
  };
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = String(searchParams.get('category') ?? '').trim();
    const sort = ALLOWED_SORTS.has(searchParams.get('sort'))
      ? searchParams.get('sort')
      : 'date_desc';

    let query = supabase.from('expenses').select('*');

    if (category && category !== 'all') {
      query = query.ilike('category', category);
    }

    if (sort === 'date_asc') {
      query = query.order('expense_date', { ascending: true }).order('created_at', { ascending: true });
    } else if (sort === 'amount_desc') {
      query = query.order('amount', { ascending: false }).order('expense_date', { ascending: false });
    } else if (sort === 'amount_asc') {
      query = query.order('amount', { ascending: true }).order('expense_date', { ascending: false });
    } else {
      query = query.order('expense_date', { ascending: false }).order('created_at', { ascending: false });
    }

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    return NextResponse.json({
      expenses: data.map(normalizeExpense),
      count: data.length
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: 'Could not load expenses.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { errors, value } = validateExpensePayload(body);

    if (errors.length > 0) {
      return NextResponse.json(
        { message: 'Validation failed.', errors },
        { status: 400 }
      );
    }

    const { data: existing, error: existingError } = await supabase
      .from('expenses')
      .select('*')
      .eq('idempotency_key', value.idempotencyKey)
      .maybeSingle();

    if (existingError) {
      throw existingError;
    }

    if (existing) {
      return NextResponse.json({
        expense: normalizeExpense(existing),
        idempotentReplay: true
      });
    }

    const { data, error } = await supabase
      .from('expenses')
      .insert({
        amount: value.amount,
        category: value.category,
        description: value.description,
        expense_date: value.date,
        idempotency_key: value.idempotencyKey
      })
      .select('*')
      .single();

    if (error) {
      if (error.code === '23505') {
        const { data: replay, error: replayError } = await supabase
          .from('expenses')
          .select('*')
          .eq('idempotency_key', value.idempotencyKey)
          .single();

        if (replayError) {
          throw replayError;
        }

        return NextResponse.json({
          expense: normalizeExpense(replay),
          idempotentReplay: true
        });
      }

      throw error;
    }

    return NextResponse.json(
      {
        expense: normalizeExpense(data),
        idempotentReplay: false
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: 'Could not create expense.' },
      { status: 500 }
    );
  }
}
