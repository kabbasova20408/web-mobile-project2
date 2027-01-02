import { useContext, useState } from 'react';
import { UserContext } from '../context/UserContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { getAllTransactions } from '../api/transactions.js';
import { Empty, ErrorMessage, Loading } from '../components/States.jsx';
import Pagination from '../components/Pagination.jsx';
import { money } from '../utils/format.js';
import { dashboardStats, filterHistory, transactionGroup, roleOf } from '../features/dashboard/model.js';
import TransactionCard from '../features/dashboard/TransactionCard.jsx';
import '../features/dashboard/dashboard.css';

const pageSize = 10;

export default function DashboardPage() {
  const { selectedUser } = useContext(UserContext);
  if (!selectedUser) return <main><Empty title="Select an account to view your dashboard." /></main>;
  return <Dashboard key={selectedUser.id} user={selectedUser} />;
}

function Dashboard({ user }) {
  const { data, loading, error, reload } = useAsync(() => getAllTransactions(user.id), [user.id]);
  const [filters, setFilters] = useState({ status: 'all', role: 'all', search: '', sort: 'newest' });
  const [page, setPage] = useState(1);
  function changeFilter(key, value) {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  }

  if (loading) return <main><Loading label="Loading dashboard…" /></main>;
  if (error) return <main><ErrorMessage error={error} onRetry={reload} /></main>;

  const now = Date.now();
  const stats = dashboardStats(data, user.id, now);
  const pending = data.filter(t => transactionGroup(t, now) === 'pending');
  const history = filterHistory(data, user.id, filters, now);
  const totalPages = Math.ceil(history.length / pageSize);
  const currentPage = Math.min(page, Math.max(totalPages, 1));
  const cards = [
    ['Total reservations', stats.total], ['Needs your attention', stats.attention],
    ['Active', stats.active], ['Upcoming', stats.upcoming], ['Completed', stats.completed],
    ...(user.roles.includes('consumer') ? [['Packages collected', stats.collected], ['Total spent', money(stats.spent)], ['Savings', money(stats.savings)]] : []),
    ...(user.roles.includes('provider') ? [['Packages provided', stats.provided], ['Completed sales', money(stats.earned)]] : []),
  ];
  return (
    <main className="dashboard">
      <header className="row between dashboard-header">
        <div><h1>Dashboard</h1><p className="muted">Your reservation activity, {user.name}.</p></div>
        <button onClick={reload}>Refresh</button>
      </header>
      <section className="dashboard-stats" aria-label="Reservation statistics">
        {cards.map(([label, value]) => <div className="card card-body" key={label}><span className="muted small">{label}</span><strong>{value}</strong></div>)}
      </section>
      <TransactionSection title="Needs your attention" rows={pending.filter(t => roleOf(t, user.id) === 'provider')} userId={user.id} attention />
      <TransactionSection title="Awaiting approval" rows={pending.filter(t => roleOf(t, user.id) === 'consumer')} userId={user.id} />
      <TransactionSection title="Active reservations" rows={data.filter(t => transactionGroup(t, now) === 'active')} userId={user.id} />
      <TransactionSection title="Upcoming reservations" rows={data.filter(t => transactionGroup(t, now) === 'upcoming')} userId={user.id} />
      <section>
        <h2>Reservation history</h2>
        <div className="history-filters">
          <label>Search<input value={filters.search} onChange={e => changeFilter('search', e.target.value)} placeholder="Title or ID" /></label>
          <label>Status<select value={filters.status} onChange={e => changeFilter('status', e.target.value)}>
            <option value="all">All statuses</option><option value="completed">Collected</option>
            <option value="rejected">Rejected</option><option value="withdrawn">Withdrawn</option>
            <option value="cancelled">Cancelled</option><option value="expired">Expired</option>
          </select></label>
          <label>Role<select value={filters.role} onChange={e => changeFilter('role', e.target.value)}>
            <option value="all">Both roles</option><option value="consumer">Customer</option><option value="provider">Business</option>
          </select></label>
          <label>Sort<select value={filters.sort} onChange={e => changeFilter('sort', e.target.value)}>
            <option value="newest">Recently updated</option><option value="oldest">Oldest updated</option><option value="price-desc">Highest price</option>
          </select></label>
        </div>
        <p className="muted small">{history.length} matching reservations</p>
        <TransactionList rows={history.slice((currentPage - 1) * pageSize, currentPage * pageSize)} userId={user.id} />
        {totalPages > 1 && <Pagination page={currentPage} totalPages={totalPages} onPage={setPage} />}
      </section>
    </main>
  );
}

function TransactionSection({ title, rows, userId, attention }) {
  return <section><h2>{title} ({rows.length})</h2><TransactionList rows={rows} userId={userId} attention={attention} /></section>;
}

function TransactionList({ rows, userId, attention }) {
  return rows.length ? <div className="transaction-list">{rows.map(t =>
    <TransactionCard key={t.id} transaction={t} userId={userId} attention={attention} />
  )}</div> : <Empty title="No reservations here." />;
}
