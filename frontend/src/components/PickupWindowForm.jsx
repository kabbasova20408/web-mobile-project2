import { useState } from 'react';
import { errorText, fromInputValue, toInputValue } from '../utils/format.js';

export default function PickupWindowForm({ period, quantity, onSave }) {
  const [start, setStart] = useState(toInputValue(period?.startAt));
  const [end, setEnd] = useState(toInputValue(period?.endAt));
  const [status, setStatus] = useState(period?.status ?? 'active');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!start || !end || end <= start) return setMessage('End must be after start.');
    if (new Date(fromInputValue(end)) <= new Date()) return setMessage('End must be in the future.');
    setBusy(true);
    try {
      await onSave({ startAt: fromInputValue(start), endAt: fromInputValue(end), capacity: quantity, status });
      setMessage('Saved.');
    } catch (e) { setMessage(errorText(e)); }
    finally { setBusy(false); }
  };

  return (
    <form className="filters" onSubmit={submit} noValidate>
      <h2>Pickup window (Baku time)</h2>
      {period && <p>{period.availableQuantity} of {quantity} packages available{period.expired ? ' · expired' : ''}</p>}
      <label>Start <input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} /></label>
      <label>End <input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} /></label>
      <label>Status
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </label>
      {message && <p role="status">{message}</p>}
      <button disabled={busy}>{busy ? 'Saving…' : 'Save window'}</button>
    </form>
  );
}
