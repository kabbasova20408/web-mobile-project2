const API = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:3001/api').replace(/\/$/, '');

async function get(path, params = {}) {
  const url = new URL(API + path);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value);
  });
  const response = await fetch(url);
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(payload?.error?.message || 'Request failed.');
    error.status = response.status;
    error.code = payload?.error?.code;
    throw error;
  }
  return payload;
}

export const getListings = (params) => get('/listings', params);
export const getListing = (id) => get('/listings/' + encodeURIComponent(id)).then((r) => r.data);
export const getCategories = () => get('/categories').then((r) => r.data);
