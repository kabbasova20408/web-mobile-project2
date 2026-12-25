import { useContext, useState } from 'react';
import { Routes, Route, useParams } from 'react-router-dom';
import ReservationForm from './components/ReservationForm';
import UserSelector from './components/UserSelector';
import MyProfile from './pages/MyProfile';
import PublicProfile from './pages/PublicProfile';
import { UserContext } from './context/UserContext';
import ListingDetails from './features/listingDetails/ListingDetails';
import DiscoveryPage from './pages/DiscoveryPage.jsx';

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

      <Routes>
        <Route
          path="/"
          element={<DiscoveryPage />}
        />

        <Route
          path="/listings/:listingId"
          element={<ListingDetailsRoute />}
        />

        <Route
          path="/profile"
          element={<MyProfile />}
        />

        <Route
          path="/users/:userId"
          element={<PublicProfile />}
        />
      </Routes>
    </>
  );
}
