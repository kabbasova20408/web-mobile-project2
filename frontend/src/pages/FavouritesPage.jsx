import { Link } from 'react-router-dom';
import { getListing } from '../api/listings.js';
import { useAsync } from '../hooks/useAsync.js';
import { useCategories } from '../hooks/useCategories.js';
import { useFavourites } from '../context/FavouritesContext.jsx';
import { Empty, Loading } from '../components/States.jsx';
import ListingCard from '../components/ListingCard.jsx';

export default function FavouritesPage() {
  const { enabled } = useFavourites();
  if (!enabled) return <main><Empty title="Select an account">Choose a user to see favourites.</Empty></main>;
  return <main><Favourites /></main>;
}

function Favourites() {
  const { ids, remove } = useFavourites();
  const { byId } = useCategories();
  const { data, loading } = useAsync(
    () => Promise.allSettled(ids.map((id) => getListing(id))).then((r) => r.map((x, i) => ({ id: ids[i], listing: x.value, failed: x.reason }))),
    [ids.join(',')],
  );
  if (ids.length === 0) return <Empty title="No favourites yet">Save listings with ♡ and they will appear here. <Link to="/">Discover food</Link></Empty>;
  if (!data) return <Loading />;
  return (
    <section>
      <h1>Your favourites {loading && <small className="muted">updating…</small>}</h1>
      <div className="grid">
        {data.filter((x) => ids.includes(x.id)).map((x) => x.listing ? (
          <ListingCard key={x.id} listing={x.listing} categoryName={byId[x.listing.categoryId]?.name} />
        ) : (
          <article key={x.id} className="card dim"><div className="card-body">
            <h3>Listing unavailable</h3>
            <p className="muted">{x.failed?.status === 404 ? 'This listing no longer exists.' : 'Could not load this listing.'}</p>
            <button onClick={() => remove(x.id)}>Remove from favourites</button>
          </div></article>
        ))}
      </div>
    </section>
  );
}