import { TERMINAL } from '../../utils/format.js';

export function roleOf(transaction, userId) {
  return transaction.providerId === userId ? 'provider' : 'consumer';
}

export function transactionGroup(transaction, now = Date.now()) {
  if (TERMINAL.includes(transaction.status) || transaction.expired) return 'past';
  if (transaction.status === 'pending') return 'pending';
  if (transaction.status === 'in_progress') return 'active';
  const snapshot = transaction.listingSnapshot;
  const starts = Date.parse(snapshot.startAt || (snapshot.startDate + 'T00:00:00+04:00'));
  return starts > now ? 'upcoming' : 'active';
}

export function dashboardStats(transactions, userId, now = Date.now()) {
  const completed = transactions.filter(t => t.status === 'completed');
  const collected = completed.filter(t => roleOf(t, userId) === 'consumer');
  const provided = completed.filter(t => roleOf(t, userId) === 'provider');
  return {
    total: transactions.length,
    attention: transactions.filter(t => transactionGroup(t, now) === 'pending' && roleOf(t, userId) === 'provider').length,
    active: transactions.filter(t => transactionGroup(t, now) === 'active').length,
    upcoming: transactions.filter(t => transactionGroup(t, now) === 'upcoming').length,
    completed: completed.length,
    collected: collected.reduce((sum, t) => sum + t.quantity, 0),
    provided: provided.reduce((sum, t) => sum + t.quantity, 0),
    spent: collected.reduce((sum, t) => sum + t.totalPrice, 0),
    earned: provided.reduce((sum, t) => sum + t.totalPrice, 0),
    savings: collected.reduce((sum, t) => sum + (t.savings ?? 0), 0),
  };
}

export function filterHistory(transactions, userId, filters, now = Date.now()) {
  const { status, role, search, sort } = filters;
  const query = search.trim().toLowerCase();
  return transactions.filter(t => transactionGroup(t, now) === 'past'
    && (status === 'all' || (status === 'expired' ? t.expired : t.status === status))
    && (role === 'all' || roleOf(t, userId) === role)
    && (!query || (t.listingSnapshot.title + ' ' + t.id).toLowerCase().includes(query)))
    .sort((a, b) => {
      if (sort === 'price-desc') return b.totalPrice - a.totalPrice;
      if (sort === 'oldest') return Date.parse(a.updatedAt) - Date.parse(b.updatedAt);
      return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
    });
}

export function transactionActions(t, userId, now = Date.now()) {
  const provider = roleOf(t, userId) === 'provider';
  const { startAt, endAt } = t.listingSnapshot;
  if (t.status === 'pending') return provider
    ? [...(t.expired ? [] : [{ status: 'confirmed', label: 'Approve' }]), { status: 'rejected', label: 'Reject' }]
    : [{ status: 'withdrawn', label: 'Withdraw request' }];
  if (t.status === 'confirmed') return [
    ...(provider && !t.expired ? [{ status: 'in_progress', label: 'Mark ready for pickup' }] : []),
    { status: 'cancelled', label: 'Cancel reservation' },
  ];
  if (t.status === 'in_progress' && provider) return [
    ...(!startAt || Date.parse(startAt) <= now ? [{ status: 'completed', label: 'Mark collected' }] : []),
    ...(t.listingSnapshot.pickupLocation && endAt && Date.parse(endAt) <= now
      ? [{ status: 'cancelled', label: 'Cancel uncollected reservation', reasonRequired: true }] : []),
  ];
  return [];
}
