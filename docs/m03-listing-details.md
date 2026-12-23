# M03 listing details — isolated implementation

Branch: feature/m03-listing-details

## Integration contract

This work intentionally does not modify App.jsx or UserContext: PR #4 is
currently editing those files. Once PR #4 is merged, synchronize this branch
with main, add a route to the shared router, and obtain selectedUser from the
existing UserContext. For example (inside a component rendered under UserProvider):

```jsx
import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from './context/UserContext.jsx';
import ListingDetails from './features/listingDetails/ListingDetails.jsx';

function ListingDetailsRoute() {
  const { selectedUser } = useContext(UserContext);
  const navigate = useNavigate();
  return <ListingDetails selectedUser={selectedUser}
    onRequest={({ listingId, availabilityId }) =>
      navigate('/listings/' + listingId + '/request', { state: { availabilityId } })} />;
}
// In existing <Routes>:
// <Route path="/listings/:listingId" element={<ListingDetailsRoute />} />
```

The suggested M06 request route is a contract to coordinate with the M06 owner,
not an existing route. Until a real M06 route exists, provide an onRequest
handler opening the agreed request configuration UI, or omit it; no fake
reservation or POST is performed. The listing ID URL supports refresh; M02
should link to this route via listing cards. Avoid maintaining a separate account
state or duplicating the user selector.

Backend should be configured with SCENARIO=food-rescue. API defaults to
http://127.0.0.1:3001/api; set VITE_API_URL if another local backend is used.
Public reads require no X-User-Id; future protected request submission must
use the selected user's ID.

## Requirement status

- M03.01: dynamic parameter component and API retrieval implemented; mount in shared router pending.
- M03.02: images, provider, availability, original/discounted price, dietary tags,
  allergens and pickup information implemented.
- M03.03: reviews, average and distribution across every API page implemented.
- M03.04: account/role/own listing/availability eligibility implemented;
  request callback integration pending shared router and M06 contract.
- M03.05: loading, invalid ID, archived/inactive/expired/sold-out states implemented;
  browser direct URL and refresh verification pending shared route integration.

## Verification (23 Dec 2026)

- `cd frontend && node --test tests/listingDetails.test.js`: 6 tests passed.
- `npm run build`: passed with temporary local router harness importing the actual feature.
  Harness reverted; shared App.jsx unchanged.
- Live local FoodRescue API smoke test using an isolated temporary data directory:
  available listing lst-001, archived listing lst-080, invalid listing ID,
  provider/availability/reviews retrieval and consumer eligibility passed.
- Browser visual/interaction verification and integrated account switching are
  not yet performed. Do not mark M03 complete until shared routing and request handoff are tested.

## AI disclosure (to copy into shared AI_USAGE.md)

| Date / member | Tool / task | AI contribution | Verification |
| --- | --- | --- | --- |
| 2026-12-23 / Nihad Suleymanov | ChatGPT / M03 implementation | Drafted isolated React listing details, API reads, availability eligibility, rating summary, scoped CSS, tests and documentation. | Six automated tests, successful build in temporary routing harness, and live local FoodRescue API smoke verified by assistant; Nihad must review and understand code and verify integrated workflows before submission. |
