import { Link } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge.jsx';
import { fmtWindow, money } from '../../utils/format.js';
import { roleOf } from './model.js';

export function scheduleLabel(t) {
  const s = t.listingSnapshot;
  return s.startAt ? fmtWindow(s.startAt, s.endAt) : [s.startDate, s.endDate].filter(Boolean).join(' – ') || 'Not scheduled';
}

export default function TransactionCard({ transaction: t, userId, attention = false }) {
  return (
    <article className="card card-body transaction-card">
      <div className="row between">
        <h3>{t.listingSnapshot.title}</h3>
        <StatusBadge status={t.status} />
      </div>
      <p className="muted small">{roleOf(t, userId) === 'provider' ? 'As business' : 'As customer'} · {t.id}</p>
      <p>{scheduleLabel(t)} · {t.quantity} package(s) · {money(t.totalPrice)}</p>
      {t.expired && <p className="error">Expired</p>}
      {t.overdue && <p className="error">Pickup overdue</p>}
      <Link to={'/transactions/' + encodeURIComponent(t.id)}>{attention ? 'Review request' : 'View details and actions'}</Link>
    </article>
  );
}
