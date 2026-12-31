import { Link } from 'react-router-dom';
import { assetUrl } from '../features/listingDetails/api.js';
import { discountPct, listingState, money } from '../utils/format.js';
import FavouriteButton from './FavouriteButton.jsx';
import StatusBadge from './StatusBadge.jsx';

export default function ListingCard({ listing, categoryName, onRemove }) {
  const a = listing.attributes;
  const state = listingState(listing);
  return (
    <article className={`card ${state.ok ? '' : 'dim'}`}>
      <img src={assetUrl(listing.images[0])} alt="" loading="lazy" />
      <div className="card-body">
        <div className="row between">
          <span className="muted">{categoryName}</span>
          <span className={`badge l-${state.key}`}>{state.label}</span>
        </div>
        <h3><Link to={`/listings/${listing.id}`}>{listing.title}</Link></h3>
        <p className="price">
          <strong>{money(listing.price)}</strong>{' '}
          <s className="muted">{money(a.originalPrice)}</s>{' '}
          <StatusBadge status="discount" label={`−${discountPct(a.originalPrice, listing.price)}%`} />
        </p>
        <p className="muted small">📍 {a.pickupLocation}</p>
        <p className="tags">{a.dietaryTags.map((t) => <span key={t} className="tag">{t}</span>)}</p>
        <div className="row between">
          <FavouriteButton listingId={listing.id} />
          {onRemove && <button onClick={onRemove}>Remove</button>}
        </div>
      </div>
    </article>
  );
}