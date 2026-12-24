import { useContext } from 'react';
import { Routes, Route } from 'react-router-dom';
import UserSelector from './components/UserSelector';
import { UserContext } from './context/UserContext';
import ListingDetails from './features/listingDetails/ListingDetails';
import DiscoveryPage from './pages/DiscoveryPage.jsx';

function ListingDetailsRoute() {
  const { selectedUser } = useContext(UserContext);

  return <ListingDetails selectedUser={selectedUser} />;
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
      </Routes>
    </>
  );
}
