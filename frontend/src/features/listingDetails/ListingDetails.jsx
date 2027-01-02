import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAsync } from '../../hooks/useAsync.js';
import { Loading, ErrorMessage, Empty } from '../../components/States.jsx';
import { money, discountPct, fmtDateTime } from '../../utils/format.js';
import { assetUrl, loadListingDetails } from './api.js';
import { ratingSummary, requestEligibility } from './model.js';
import FavouriteButton from '../../components/FavouriteButton.jsx';
import ReviewActions from '../../components/ReviewActions.jsx';
import './listingDetails.css';

function ListingImage({ src, title }) {
  const [failed, setFailed] = useState(false);
  return src && !failed
    ? <img src={src} alt={title} onError={() => setFailed(true)} />
    : <div className="ld-image-fallback">Image unavailable</div>;
}

function Gallery({ images, title }) {
  const urls = (images || []).map(assetUrl).filter(Boolean);
  const [index, setIndex] = useState(0);
  return <section aria-label="Listing images" className="ld-gallery">
    <ListingImage key={urls[index]} src={urls[index]} title={title} />
    {urls.length > 1 && <div className="ld-thumbs">
      {urls.map((url, i) => <button type="button" key={i} aria-pressed={index === i}
        aria-label={'Show image ' + (i + 1)} onClick={() => setIndex(i)}>
        <img src={url} alt="" />
      </button>)}
    </div>}
  </section>;
}

export function ReviewList({ reviews }) {
  const rating = ratingSummary(reviews);
  return <section className="ld-panel" aria-labelledby="ld-reviews">
    <h2 id="ld-reviews">Customer reviews</h2>
    {rating.count === 0 ? <Empty title="No reviews yet." /> : <>
      <p className="ld-rating"><strong>{rating.average.toFixed(1)} / 5</strong> · {rating.count} review{rating.count === 1 ? '' : 's'}</p>
      <div className="ld-distribution">
        {[5, 4, 3, 2, 1].map(stars => <div key={stars}>
          <span>{stars} star{stars === 1 ? '' : 's'}</span>
          <meter min={0} max={rating.count} value={rating.distribution[stars - 1]} aria-label={stars + ' star reviews'} />
          <span>{rating.distribution[stars - 1]}</span>
        </div>)}
      </div>
      <ul className="ld-reviews">
        {reviews.map(review => <li key={review.id}>
          <strong>{review.rating} / 5</strong>
          {review.createdAt && <time dateTime={review.createdAt}>{fmtDateTime(review.createdAt)}</time>}
          <p>{review.comment || 'No written comment.'}</p>
        </li>)}
      </ul>
    </>}
  </section>;
}

function DetailsContent({ data, selectedUser, onRequest, reload }) {
  const { listing, provider, availability, reviews } = data;
  const a = listing.attributes ?? {};
  const eligibility = requestEligibility(listing, availability, selectedUser);
  const discontinued = listing.status !== 'active' || listing.expired || (listing.requestable === false && listing.availableQuantity > 0);
  const rating = ratingSummary(reviews);
  const discount = discountPct(a.originalPrice, listing.price);
  const begin = () => {
    const selectedWindow = availability.find(
      (period) => period.id === eligibility.availabilityId
    );

    if (!selectedWindow) return;

    onRequest({ 
      listing: {
      ...listing,
      availableQuantity: selectedWindow.availableQuantity
    },
    listingId: listing.id,
    availabilityId: eligibility.availabilityId
    });
  };

  return <main className="ld-page">
    <nav aria-label="Breadcrumb"><Link to="/">Discovery</Link> / Listing details</nav>
    <div className="ld-grid">
      <Gallery images={listing.images} title={listing.title} />
      <section className="ld-panel ld-summary" aria-labelledby="ld-title">
        <h1 id="ld-title">{listing.title}</h1>
        <p className="muted">{provider.attributes?.businessName || provider.name} · {provider.location}</p>
        <p>{rating.count ? rating.average.toFixed(1) + ' / 5 · ' + rating.count + ' reviews' : 'Not yet rated'}</p>
        <div className="ld-price"><strong>{money(listing.price)}</strong>
          {a.originalPrice > listing.price && <><s>{money(a.originalPrice)}</s><span className="ld-discount">{discount}% off</span></>}
        </div>
        <FavouriteButton listingId={listing.id} />
        <p>{listing.description}</p>
        <dl className="ld-facts">
          <dt>Listing status</dt><dd>{listing.status}</dd>
          <dt>Availability</dt><dd>{discontinued ? 'Unavailable' : listing.availableQuantity + ' packages remaining'}</dd>
          <dt>Pickup location</dt><dd>{a.pickupLocation || 'Not specified'}</dd>
          <dt>Dietary tags</dt><dd>{a.dietaryTags?.length ? a.dietaryTags.join(', ') : 'Not specified'}</dd>
          <dt>Allergens</dt><dd>{a.allergens?.length ? a.allergens.join(', ') : 'None listed; verify with provider'}</dd>
        </dl>
        <button type="button" className="ld-reserve" disabled={!eligibility.allowed || !onRequest} onClick={begin}>
          Start reservation
        </button>
        {!eligibility.allowed && <p className="muted" role="status">{eligibility.reason}</p>}
        {eligibility.allowed && !onRequest && <p className="muted">Reservation configuration will be connected in M06.</p>}
      </section>
    </div>
    <section className="ld-panel" aria-labelledby="ld-pickup">
      <div className="ld-heading"><h2 id="ld-pickup">Pickup availability</h2><button type="button" onClick={reload}>Refresh availability</button></div>
      {availability.length === 0 ? <Empty title="No pickup windows." /> : <ul className="ld-windows">
        {availability.map(period => <li key={period.id}>
          <strong>{fmtDateTime(period.startAt)} – {fmtDateTime(period.endAt)}</strong>
          <span>{period.requestable && Date.parse(period.endAt) > Date.now() ? period.availableQuantity + ' available' : 'Unavailable'}</span>
        </li>)}
      </ul>}
    </section>
    <ReviewList reviews={reviews} />

    {selectedUser?.roles.includes('consumer') && (
      <ReviewActions
        key={`${selectedUser.id}:${listing.id}`}
        userId={selectedUser.id}
        listingId={listing.id}
        reviews={reviews}
        onSuccess={reload}
      />
    )}
  </main>;
}

function ListingDetailsForId({ listingId, selectedUser, onRequest }) {
  const { data, loading, error, reload } = useAsync(() => loadListingDetails(listingId), [listingId]);
  if (loading) return <main className="ld-page"><Loading label="Loading listing details…" /></main>;
  if (error) return <main className="ld-page">
    {error.status === 404 ? <Empty title="Listing or related information not found." /> : <ErrorMessage error={error} onRetry={reload} />}
    <Link to="/">Back to discovery</Link>
  </main>;
  return data ? <DetailsContent data={data} selectedUser={selectedUser} onRequest={onRequest} reload={reload} /> : null;
}

export default function ListingDetails({ selectedUser, onRequest }) {
  const { listingId } = useParams();
  if (!listingId) return <main className="ld-page"><Empty title="Listing not found." /><Link to="/">Back to discovery</Link></main>;
  return <ListingDetailsForId key={listingId} listingId={listingId} selectedUser={selectedUser} onRequest={onRequest} />;
}