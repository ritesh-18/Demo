const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error('Missing VITE_API_BASE_URL. Add it to frontend/.env');
}

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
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
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('The request took too long. Please try again.');
    }

    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function fetchExpenses({ category = 'all', sort = 'date_desc' } = {}) {
  const params = new URLSearchParams();
  if (category && category !== 'all') params.set('category', category);
  if (sort) params.set('sort', sort);

  const query = params.toString();
  return request(`/expenses${query ? `?${query}` : ''}`);
}

export function createExpense(expense) {
  return request('/expenses', {
    method: 'POST',
    body: JSON.stringify(expense)
  });
}
