import { useContext, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { UserContext } from '../context/UserContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { getTransaction, updateTransactionStatus } from '../api/transactions.js';
import { Empty, ErrorMessage, Loading } from '../components/States.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { errorText, fmtDateTime, money } from '../utils/format.js';
import { roleOf, transactionActions } from '../features/dashboard/model.js';
import { scheduleLabel } from '../features/dashboard/TransactionCard.jsx';

export default function TransactionDetails() {
  const { transactionId } = useParams();
  const { selectedUser } = useContext(UserContext);
  if (!selectedUser) return <main><Empty title="Select an account first." /></main>;
  return <Details key={selectedUser.id + ':' + transactionId} userId={selectedUser.id} id={transactionId} />;
}

function Details({ userId, id }) {
  const { data: t, loading, error, reload } = useAsync(() => getTransaction(userId, id), [userId, id]);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function act(action) {
    if (busy || (action.reasonRequired && !reason.trim())) return;
    setBusy(true);
    setMessage('');
    try {
      await updateTransactionStatus(userId, id, action.status, reason);
      setReason('');
      reload();
    } catch (e) {
      setMessage(errorText(e));

      if (
        e.code === 'INSUFFICIENT_CAPACITY' ||
        e.code === 'AVAILABILITY_EXPIRED' ||
        e.code === 'AVAILABILITY_INACTIVE' ||
        e.code === 'LISTING_INACTIVE' ||
        e.code === 'SCHEDULE_CONFLICT' ||
        e.code === 'INVALID_STATUS_TRANSITION'
      ) {
        reload();
      }
    } finally { setBusy(false); }
  }

  return <main>
    <p><Link to="/dashboard">← Back to dashboard</Link></p>
    {loading ? <Loading /> : error ? <ErrorMessage error={error} onRetry={reload} /> : <>
      <h1>{t.listingSnapshot.title}</h1>
      <p>{t.id} · {roleOf(t, userId) === 'provider' ? 'Business' : 'Customer'} · <StatusBadge status={t.status} /></p>
      {t.expired && <p className="error">Reservation expired.</p>}
      {t.overdue && <p className="error">Pickup overdue.</p>}
      <section className="card card-body">
        <h2>Reservation details</h2>
        <p>Schedule: {scheduleLabel(t)}</p>
        {t.listingSnapshot.pickupLocation && <p>Pickup location: {t.listingSnapshot.pickupLocation}</p>}
        <p>Quantity: {t.quantity}</p><p>Total: {money(t.totalPrice)}</p>
        {t.savings !== undefined && <p>Savings: {money(t.savings)}</p>}
        <p>Customer: <Link to={'/users/' + t.consumerId}>{t.consumerId}</Link></p>
        <p>Business: <Link to={'/users/' + t.providerId}>{t.providerId}</Link></p>
        <p><Link to={'/listings/' + t.listingId}>Open listing{t.status === 'completed' && roleOf(t, userId) === 'consumer' ? ' / write or edit review' : ''}</Link></p>
      </section>
      {message && <p role="alert" className="error">{message}</p>}

      {transactionActions(t, userId).length > 0 && <section>
        <h2>Available actions</h2>
        <label>Reason (required for cancelling uncollected food)<textarea value={reason} onChange={e => setReason(e.target.value)} maxLength={2000} disabled={busy} /></label>
        <div className="transaction-actions">{transactionActions(t, userId).map(action => <button type="button" key={action.status} onClick={() => act(action)} disabled={busy || (action.reasonRequired && !reason.trim())}>{action.label}</button>)}</div>
      </section>}
      <section><h2>Status history</h2><ol>{t.statusHistory.map((entry, index) => <li key={index}><StatusBadge status={entry.status} /> {fmtDateTime(entry.changedAt)} · {entry.changedBy}{entry.reason && ' — ' + entry.reason}</li>)}</ol></section>
    </>}
  </main>;
}
