const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error('Missing NEXT_PUBLIC_API_BASE_URL in nextjs-app/.env');
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const details = Array.isArray(payload.errors) ? ` ${payload.errors.join(' ')}` : '';
    throw new Error(`${payload.message || 'Request failed.'}${details}`);
  }

  return payload;
}

export function fetchExpenses({ category = 'all', sort = 'date_desc' } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'all') params.set('category', category);
  if (sort) params.set('sort', sort);

  const query = params.toString();
  return request(`/api/expenses${query ? `?${query}` : ''}`, {
    cache: 'no-store'
  });
}

export function createExpense(expense) {
  return request('/api/expenses', {
    method: 'POST',
    body: JSON.stringify(expense)
  });
}
