import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { UserContext } from '../context/UserContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { getAllTransactions } from '../api/transactions.js';
import { Empty, ErrorMessage, Loading } from '../components/States.jsx';
import { fmtDateTime, fromInputValue, toInputValue } from '../utils/format.js';
import { isPlannable, planRows } from '../features/planner/model.js';

export default function PlannerPage() {
  const { selectedUser } = useContext(UserContext);
  if (!selectedUser?.roles.includes('consumer')) return <main><Empty title="Select a customer account" /></main>;
  return <Planner key={selectedUser.id} userId={selectedUser.id} />;
}

function Planner({ userId }) {
  const { data, loading, error, reload } = useAsync(() => getAllTransactions(userId), [userId]);
  const [plans, setPlans] = useLocalStorage(`fr:pickup-plans:${userId}`, {});

  if (loading || (!data && !error)) return <main><Loading label="Loading reservations…" /></main>;
  if (error) return <main><ErrorMessage error={error} onRetry={reload} /></main>;

  const rows = planRows(data.filter((t) => isPlannable(t, userId)), plans);
  const change = (id, values) => setPlans((prev) => ({ ...prev, [id]: { minutes: 15, ...prev[id], ...values } }));
  const clear = (id) => setPlans((prev) => {
    const next = { ...prev };
    delete next[id];
    return next;
  });

  return (
    <main>
      <h1>Pickup planner</h1>
      <p className="muted">Planned collections are listed in order. Times are Baku time.</p>
      <button type="button" onClick={reload}>Refresh</button>
      {rows.length === 0 ? <Empty title="No confirmed or ready reservations to plan." /> : (
        <ol>
          {rows.map(({ t, plan, outside, conflicts }) => (
            <li key={t.id} className="card card-body">
              <h3><Link to={`/transactions/${t.id}`}>{t.listingSnapshot.title}</Link></h3>
              <p>{t.status === 'in_progress' ? 'Ready for pickup' : 'Confirmed'} · {t.listingSnapshot.pickupLocation}</p>
              <p>Pickup window: {fmtDateTime(t.listingSnapshot.startAt)} – {fmtDateTime(t.listingSnapshot.endAt)}</p>
              <div className="row">
                <label>Planned time{' '}
                  <input type="datetime-local" value={plan ? toInputValue(plan.at) : ''}
                    onChange={(e) => (e.target.value ? change(t.id, { at: fromInputValue(e.target.value) }) : clear(t.id))} />
                </label>
                {plan && (
                  <>
                    <label>Duration{' '}
                      <select value={plan.minutes} onChange={(e) => change(t.id, { minutes: Number(e.target.value) })}>
                        {[10, 15, 30, 45, 60].map((m) => <option key={m} value={m}>{m} min</option>)}
                      </select>
                    </label>
                    <button type="button" onClick={() => clear(t.id)}>Remove plan</button>
                  </>
                )}
              </div>
              {outside && <p className="error" role="alert">This plan is outside the pickup window.</p>}
              {conflicts.length > 0 && <p className="error" role="alert">Conflicts with: {conflicts.join(', ')}</p>}
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
