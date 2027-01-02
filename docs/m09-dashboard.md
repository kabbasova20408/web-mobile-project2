# M09 – Dashboard and history (FoodRescue)

## Requirement mapping

- M09.01: The selected user's dashboard distinguishes pending requests requiring provider approval from customer requests awaiting approval.
- M09.02: Confirmed future pickup windows are upcoming; confirmed current windows and ready reservations are active (overdue ready reservations stay active); terminal and expired reservations are in history.
- M09.03: History supports status, role and text filters, sorting by update time or total price and local pagination.
- M09.04: Transaction API requests include the selected user's identity and follow every pagination page. Counts, completed quantities, and completed money/savings are derived from the full collection, not from the currently displayed page or filter.
- M09.05: Transaction cards open a participant-only detail page with snapshot, status timeline, allowed status actions, and a link to the listing/review flow. Successful reservation creation also links to its detail page.

## Manual verification

1. Start the backend in `food-rescue` mode and run the frontend with Vite. Select a seeded customer.
2. Open Dashboard. Compare counts with GET /api/transactions?role=all using the customer's X-User-Id. The totals must not change when filtering history.
3. Switch to a provider with pending requests. Approve a pending request on its detail page. Return to Dashboard and verify that the pending count changes and the reservation moves to the appropriate scheduled section.
4. Select a different account; transaction data must be scoped to that account. Try an unrelated reservation URL and verify the backend denies access.
5. Filter by collected, rejected, cancelled or expired; search by listing title or transaction ID and change the sort. Clear the filters; ensure history pagination works.
6. Open a completed customer reservation and follow its listing link to the existing review flow.

Automated checks: `node --test frontend/tests/dashboard.test.js`, `npm test`, and `cd frontend && npm run build`.
