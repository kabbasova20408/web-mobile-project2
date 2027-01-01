import { useContext } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { UserContext } from '../context/UserContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { getOne, getWindows, saveListing, saveWindow } from '../api/provider.js';
import { Empty, ErrorMessage, Loading } from '../components/States.jsx';
import ListingForm from '../components/ListingForm.jsx';
import PickupWindowForm from '../components/PickupWindowForm.jsx';

export default function ListingEditor() {
  const { listingId } = useParams();
  const { selectedUser } = useContext(UserContext);
  if (!selectedUser?.roles.includes('provider')) return <main><Empty title="Select a business account" /></main>;
  return <Editor key={`${selectedUser.id}:${listingId}`} userId={selectedUser.id} listingId={listingId} />;
}

function Editor({ userId, listingId }) {
  const navigate = useNavigate();
  const { data, error, reload } = useAsync(
    () => (listingId ? Promise.all([getOne(listingId), getWindows(listingId)]) : Promise.resolve([null, []])),
    [listingId],
  );
  if (error) return <main><ErrorMessage error={error} onRetry={reload} /></main>;
  if (!data) return <main><Loading /></main>;
  const [listing, windows] = data;
  if (listing && (listing.providerId !== userId || listing.status === 'archived')) {
    return <main><Empty title="You cannot edit this listing" /></main>;
  }

  return (
    <main>
      <p><Link to="/provider">← My listings</Link></p>
      <h1>{listing ? 'Edit listing' : 'New listing'}</h1>
      <ListingForm
        listing={listing}
        onSave={async (body) => {
          const saved = await saveListing(userId, listingId, listing ? body : { ...body, images: [] });
          if (listing) reload(); else navigate(`/provider/${saved.id}`);
        }}
      />
      {listing && (
        <PickupWindowForm
          period={windows[0]}
          quantity={listing.quantity}
          onSave={async (body) => { await saveWindow(userId, listingId, windows[0]?.id, body); reload(); }}
        />
      )}
    </main>
  );
}
