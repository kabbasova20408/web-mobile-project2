const API_URL = (import.meta.env?.VITE_API_URL || 'http://127.0.0.1:3001/api').replace(/\/$/, '');

async function request(path, userId, options = {}) {
  const response = await fetch(API_URL + path, {
    ...options,
    headers: { 'X-User-Id': userId, ...options.headers },
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(result?.error?.message || 'Transaction request failed.');
    error.code = result?.error?.code;
    error.details = result?.error?.details;
    throw error;
  }
  return result;
}

// Fetch every page before deriving dashboard counts or filtering history.
export async function getAllTransactions(userId) {
  const transactions = new Map();
  let page = 1;
  while (true) {
    const params = new URLSearchParams({ page, limit: 100, role: 'all' });
    const result = await request('/transactions?' + params, userId);
    result.data.forEach(transaction => transactions.set(transaction.id, transaction));
    if (!result.pagination.hasNextPage) break;
    page++;
  }
  return [...transactions.values()];
}

export const getTransaction = async (userId, id) =>
  (await request('/transactions/' + encodeURIComponent(id), userId)).data;

export const updateTransactionStatus = async (userId, id, status, reason) =>
  (await request('/transactions/' + encodeURIComponent(id) + '/status', userId, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, ...(reason?.trim() ? { reason: reason.trim() } : {}) }),
  })).data;
