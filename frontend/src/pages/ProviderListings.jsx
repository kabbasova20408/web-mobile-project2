import { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { UserContext } from '../context/UserContext.jsx';
import { useAsync } from '../hooks/useAsync.js';
import { archiveListing, getMine, saveListing } from '../api/provider.js';
import { Empty, ErrorMessage, Loading } from '../components/States.jsx';
import Pagination from '../components/Pagination.jsx';
import { errorText, listingState, money } from '../utils/format.js';

export default function ProviderListings() {
  const { selectedUser } = useContext(UserContext);
  if (!selectedUser?.roles.includes('provider')) return <main><Empty title="Select a business account" /></main>;
  return <Mine key={selectedUser.id} userId={selectedUser.id} />;
}

function Mine({ userId }) {
  const [status, setStatus] = useState('active');
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const { data, loading, error, reload } = useAsync(() => getMine(userId, status, page), [userId, status, page]);

  const run = async (action) => {
    setBusy(true);
    setMessage('');
    try { await action(); reload(); }
    catch (e) { setMessage(errorText(e)); }
    finally { setBusy(false); }
  };

  return (
    <main>
      <h1>My listings</h1>
      <p><Link to="/provider/new">+ New listing</Link></p>
      <label>Status{' '}
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="archived">Archived</option>
        </select>
      </label>
      {message && <p className="error" role="alert">{message}</p>}
      {error ? <ErrorMessage error={error} onRetry={reload} /> : loading || !data ? <Loading /> :
        data.data.length === 0 ? <Empty title="No listings here" /> : (
          <>
            {data.data.map((l) => (
              <article key={l.id} className="card card-body">
                <h3>{l.title}</h3>
                <p>{money(l.price)} · {listingState(l).label}</p>
                {l.status !== 'archived' && (
                  <div className="row">
                    <Link to={`/provider/${l.id}`}>Edit</Link>
                    <button disabled={busy} onClick={() => run(() => saveListing(userId, l.id, { status: l.status === 'active' ? 'inactive' : 'active' }))}>
                      {l.status === 'active' ? 'Deactivate' : 'Activate'}
                    </button>
                    <button disabled={busy} onClick={() => run(() => archiveListing(userId, l.id))}>Archive</button>
                  </div>
                )}
              </article>
            ))}
            <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onPage={setPage} />
          </>
        )}
    </main>
  );
}
