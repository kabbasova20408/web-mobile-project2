// Public reads only. Keep this module local to M03 until the team agrees
// on a shared API client. VITE_API_URL can override the local backend.
const API = (import.meta.env?.VITE_API_URL || 'http://127.0.0.1:3001/api').replace(/\/$/, '');

async function get(path, fetcher) {
  const response = await fetcher(API + path);
  const payload = await response.json();
  if (!response.ok) {
    const error = new Error(payload.error?.message || 'Could not load listing information.');
    error.status = response.status;
    error.code = payload.error?.code;
    throw error;
  }
  return payload;
}

export function assetUrl(path) {
  if (typeof path !== 'string' || !path) return '';
  try {
    const url = new URL(path, API + '/');
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}

export async function loadListingDetails(listingId, fetcher = fetch) {
  const id = encodeURIComponent(listingId);
  const { data: listing } = await get('/listings/' + id, fetcher);
  // Fetch every review page so the average is not limited to page one.
  async function allReviews() {
    const reviews = [];
    let page = 1;
    while (true) {
      const result = await get('/reviews?' + new URLSearchParams({
        listingId, page: String(page), limit: '100',
      }), fetcher);
      reviews.push(...result.data);
      if (!result.pagination.hasNextPage) return reviews;
      page += 1;
    }
  }
  const [provider, availability, reviews] = await Promise.all([
    get('/users/' + encodeURIComponent(listing.providerId), fetcher),
    get('/listings/' + id + '/availability', fetcher),
    allReviews(),
  ]);
  return { listing, provider: provider.data, availability: availability.data, reviews };
}
