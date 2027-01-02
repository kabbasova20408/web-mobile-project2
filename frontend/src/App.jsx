import { useContext, useState } from 'react';
import { Routes, Route, Link, useParams } from 'react-router-dom';
import ReservationForm from './components/ReservationForm';
import UserSelector from './components/UserSelector';
import MyProfile from './pages/MyProfile';
import PublicProfile from './pages/PublicProfile';
import { UserContext } from './context/UserContext';
import ListingDetails from './features/listingDetails/ListingDetails';
import FavouritesPage from './pages/FavouritesPage.jsx';
import ProviderListings from './pages/ProviderListings.jsx';
import ListingEditor from './pages/ListingEditor.jsx';
import DiscoveryPage from './pages/DiscoveryPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import PlannerPage from './pages/PlannerPage.jsx';
import TransactionDetails from './pages/TransactionDetails.jsx';

function ListingDetailsRoute() {
  const { selectedUser } = useContext(UserContext);
  const { listingId } = useParams();

  return (
    <ReservationFlow
      key={listingId + ":" + selectedUser?.id}
      selectedUser={selectedUser}
    />
  );
}

function ReservationFlow({ selectedUser }) {
  const [request, setRequest] = useState(null);

  if (request) {
    return (
      <ReservationForm
        listing={request.listing}
        availabilityId={request.availabilityId}
        userId={selectedUser.id}
        onCancel={() => setRequest(null)}
      />
    );
  }

  return (
    <ListingDetails
      selectedUser={selectedUser}
      onRequest={setRequest}
    />
  );
}

export default function App() {
  return (
    <>
      <UserSelector />
      <nav className="main-nav" aria-label="Main">
        <Link to="/">Discover</Link>
        <Link to="/favourites">Favourites</Link>
        <Link to="/provider">My listings</Link>
        <Link to="/profile">My profile</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/planner">Pickup planner</Link>
      </nav>

      <Routes>
        <Route path="/" element={<DiscoveryPage />} />
        <Route path="/listings/:listingId" element={<ListingDetailsRoute />} />
        <Route path="/favourites" element={<FavouritesPage />} />
        <Route path="/provider" element={<ProviderListings />} />
        <Route path="/provider/new" element={<ListingEditor />} />
        <Route path="/provider/:listingId" element={<ListingEditor />} />
        <Route path="/profile" element={<MyProfile />} />
        <Route path="/planner" element={<PlannerPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/transactions/:transactionId" element={<TransactionDetails />} />
        <Route path="/users/:userId" element={<PublicProfile />} />
      </Routes>
    </>
  );
}