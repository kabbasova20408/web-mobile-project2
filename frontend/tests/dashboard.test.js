import { test } from 'node:test';
import assert from 'node:assert/strict';
import { transactionGroup, dashboardStats, filterHistory, transactionActions } from '../src/features/dashboard/model.js';
import { getAllTransactions } from '../src/api/transactions.js';

const now = Date.parse('2027-01-02T10:00:00Z');
const make = (id, status, options = {}) => ({
  id, status, consumerId: 'customer', providerId: 'business', quantity: 2,
  totalPrice: 800, savings: 400, updatedAt: '2027-01-02T08:00:00Z',
  listingSnapshot: { title: 'Lunch', startAt: '2027-01-02T09:00:00Z', endAt: '2027-01-02T12:00:00Z', pickupLocation: 'Baku' },
  ...options,
});
const future = { title: 'Dinner', startAt: '2027-01-03T09:00:00Z', endAt: '2027-01-03T12:00:00Z' };

test('groups reservations by status, timing and expired flags', () => {
  assert.equal(transactionGroup(make('1', 'pending'), now), 'pending');
  assert.equal(transactionGroup(make('2', 'confirmed'), now), 'active');
  assert.equal(transactionGroup(make('3', 'confirmed', { listingSnapshot: future }), now), 'upcoming');
  assert.equal(transactionGroup(make('4', 'completed'), now), 'past');
  assert.equal(transactionGroup(make('5', 'pending', { expired: true }), now), 'past');
  assert.equal(transactionGroup(make('6', 'in_progress', { overdue: true }), now), 'active');
});

test('statistics are independent of history filters and distinguish role and actual completed amounts', () => {
  const rows = [make('1', 'completed'), make('2', 'completed', { consumerId: 'other', providerId: 'customer' }), make('3', 'pending'), make('4', 'pending', { consumerId: 'other', providerId: 'customer' }), make('5', 'confirmed', { listingSnapshot: future })];
  const s = dashboardStats(rows, 'customer', now);
  assert.equal(s.total, 5);
  assert.equal(s.attention, 1);
  assert.equal(s.completed, 2);
  assert.equal(s.upcoming, 1);
  assert.equal(s.spent, 800);
  assert.equal(s.earned, 800);
  assert.equal(s.savings, 400);
  assert.equal(s.collected, 2);
});

test('history filters, text searches and sorts without mutating source', () => {
  const rows = [make('1', 'completed'), make('2', 'cancelled', { totalPrice: 3000 }), make('3', 'pending'), make('4', 'confirmed', { expired: true })];
  const base = { status: 'all', role: 'all', search: '', sort: 'price-desc' };
  assert.deepEqual(filterHistory(rows, 'customer', base, now).map(t => t.id), ['2', '1', '4']);
  assert.deepEqual(filterHistory(rows, 'customer', { ...base, status: 'expired' }, now).map(t => t.id), ['4']);
  assert.deepEqual(filterHistory(rows, 'customer', { ...base, search: 'LUNCH', role: 'provider' }, now), []);
  assert.equal(rows[0].id, '1');
});

test('status actions depend on participant role and timing', () => {
  const pending = make('1', 'pending');
  assert.deepEqual(transactionActions(pending, 'business', now).map(a => a.status), ['confirmed', 'rejected']);
  assert.deepEqual(transactionActions(pending, 'customer', now).map(a => a.status), ['withdrawn']);
  assert.deepEqual(transactionActions({ ...pending, expired: true }, 'business', now).map(a => a.status), ['rejected']);
  assert.deepEqual(transactionActions(make('2', 'completed'), 'business', now), []);
  const overdue = make('3', 'in_progress', { listingSnapshot: { ...pending.listingSnapshot, endAt: '2027-01-02T09:30:00Z' } });
  assert.equal(transactionActions(overdue, 'business', now).find(a => a.status === 'cancelled').reasonRequired, true);
});

test('transaction API fetches all pages using the selected user identity', async () => {
  const original = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, options });
    const page = Number(new URL(url).searchParams.get('page'));
    return { ok: true, json: async () => ({ data: [make(String(page), 'completed')], pagination: { hasNextPage: page < 3 } }) };
  };
  try {
    const rows = await getAllTransactions('customer');
    assert.equal(rows.length, 3);
    assert.equal(calls.length, 3);
    assert.ok(calls.every(call => call.options.headers['X-User-Id'] === 'customer'));
  } finally { globalThis.fetch = original; }
});
