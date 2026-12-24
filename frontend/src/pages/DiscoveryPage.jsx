import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getListings } from '../api/listings.js';
import { useAsync } from '../hooks/useAsync.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { useCategories } from '../hooks/useCategories.js';
import { toQepik, isMoneyInput } from '../utils/format.js';
import ListingCard from '../components/ListingCard.jsx';
import Pagination from '../components/Pagination.jsx';
import { Empty, ErrorMessage, Loading } from '../components/States.jsx';

const DIETARY = ['vegetarian', 'vegan', 'halal', 'gluten-free', 'dairy-free'];
const SORTS = {
  newest: { sort: 'createdAt', order: 'desc', label: 'Newest' },
  priceAsc: { sort: 'price', order: 'asc', label: 'Price: low to high' },
  priceDesc: { sort: 'price', order: 'desc', label: 'Price: high to low' },
  titleAsc: { sort: 'title', order: 'asc', label: 'Name A–Z' },
  updated: { sort: 'updatedAt', order: 'desc', label: 'Recently updated' },
};

export default function DiscoveryPage() {
  const [params, setParams] = useSearchParams();
  const p = (k) => params.get(k) ?? '';
  const { categories, byId } = useCategories();
  const [text, setText] = useState(p('q'));
  const debouncedText = useDebounce(text, 400);

  const patch = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v === '' || v == null ? next.delete(k) : next.set(k, v)));
    if (!('page' in changes)) next.delete('page');
    setParams(next);
  };
  useEffect(() => { if (debouncedText !== p('q')) patch({ q: debouncedText.trim() }); }, [debouncedText]); // eslint-disable-line

  const priceError = (p('min') && !isMoneyInput(p('min'))) || (p('max') && !isMoneyInput(p('max'))) ||
    (p('min') && p('max') && isMoneyInput(p('min')) && isMoneyInput(p('max')) && toQepik(p('min')) > toQepik(p('max')))
    ? 'Enter a valid price range (min ≤ max).' : '';
  const sort = SORTS[p('sort')] ?? SORTS.newest;

  const query = useMemo(() => ({
    search: p('q'), categoryId: p('cat'), dietaryTag: p('diet'), minDiscount: p('disc'), pickupDate: p('date'),
    available: p('avail'), sort: sort.sort, order: sort.order, page: p('page') || 1, limit: 12,
    ...(priceError ? {} : { minPrice: p('min') ? toQepik(p('min')) : '', maxPrice: p('max') ? toQepik(p('max')) : '' }),
  }), [params, priceError]); // eslint-disable-line

  const { data, loading, error, reload } = useAsync(() => getListings(query), [JSON.stringify(query)]);
  const reset = () => { setText(''); setParams({}); };
  const hasFilters = [...params.keys()].length > 0;

  return (
    <main className="layout-2">
      <aside className="filters" aria-label="Search and filters">
        <h2>Find food</h2>
        <label>Search
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. sourdough" />
        </label>
        <label>Category
          <select value={p('cat')} onChange={(e) => patch({ cat: e.target.value })}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <fieldset>
          <legend>Price per package (AZN)</legend>
          <div className="row gap">
            <input aria-label="Minimum price" inputMode="decimal" placeholder="min" value={p('min')} onChange={(e) => patch({ min: e.target.value })} />
            <input aria-label="Maximum price" inputMode="decimal" placeholder="max" value={p('max')} onChange={(e) => patch({ max: e.target.value })} />
          </div>
          {priceError && <p className="error" role="alert">{priceError}</p>}
        </fieldset>
        <label>Availability
          <select value={p('avail')} onChange={(e) => patch({ avail: e.target.value })}>
            <option value="">All</option>
            <option value="true">Can be reserved now</option>
            <option value="false">Sold out / expired</option>
          </select>
        </label>
        <label>Dietary tag
          <select value={p('diet')} onChange={(e) => patch({ diet: e.target.value })}>
            <option value="">Any</option>
            {DIETARY.map((d) => <option key={d}>{d}</option>)}
          </select>
        </label>
        <label>Minimum discount
          <select value={p('disc')} onChange={(e) => patch({ disc: e.target.value })}>
            <option value="">Any</option>
            {[20, 30, 40, 50, 60].map((d) => <option key={d} value={d}>{d}% or more</option>)}
          </select>
        </label>
        <label>Pickup date
          <input type="date" value={p('date')} onChange={(e) => patch({ date: e.target.value })} />
        </label>
        <label>Sort by
          <select value={p('sort') || 'newest'} onChange={(e) => patch({ sort: e.target.value })}>
            {Object.entries(SORTS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
        </label>
        <button onClick={reset} disabled={!hasFilters && !text}>Reset filters</button>
      </aside>

      <section aria-live="polite">
        <h1>Surplus food near you</h1>
        {error ? <ErrorMessage error={error} onRetry={reload} /> :
          !data ? <Loading label="Loading listings…" /> : (
            <>
              <p className="muted">{data.pagination.totalItems} result{data.pagination.totalItems === 1 ? '' : 's'}{loading && ' · updating…'}</p>
              {data.data.length === 0 ? (
                <Empty title="No listings match your filters"><button onClick={reset}>Reset filters</button></Empty>
              ) : (
                <div className={`grid ${loading ? 'busy' : ''}`}>
                  {data.data.map((l) => <ListingCard key={l.id} listing={l} categoryName={byId[l.categoryId]?.name} />)}
                </div>
              )}
              <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onPage={(n) => patch({ page: n })} />
            </>
          )}
      </section>
    </main>
  );
}
