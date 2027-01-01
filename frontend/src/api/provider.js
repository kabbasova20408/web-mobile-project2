const API = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:3001/api').replace(/\/$/, '');

async function request(path, { method = 'GET', userId, body } = {}) {
  const response = await fetch(API + path, {
    method,
    headers: { ...(userId && { 'X-User-Id': userId }), ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw Object.assign(new Error(), payload?.error, { status: response.status });
  return payload;
}

export const getMine = (providerId, status, page) =>
  request('/listings?' + new URLSearchParams({ providerId, status, page, limit: 12 }));
export const getOne = (id) => request(`/listings/${id}`).then((r) => r.data);
export const getWindows = (id) => request(`/listings/${id}/availability`).then((r) => r.data);
export const saveListing = (userId, id, body) =>
  request(id ? `/listings/${id}` : '/listings', { method: id ? 'PATCH' : 'POST', userId, body }).then((r) => r.data);
export const archiveListing = (userId, id) => request(`/listings/${id}`, { method: 'DELETE', userId });
export const saveWindow = (userId, listingId, windowId, body) =>
  request(windowId ? `/availability/${windowId}` : `/listings/${listingId}/availability`,
    { method: windowId ? 'PATCH' : 'POST', userId, body });
