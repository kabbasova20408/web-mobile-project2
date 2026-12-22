import { errorText } from '../utils/format.js';

export const Loading = ({ label = 'Loading…' }) => <p className="state" role="status">{label}</p>;

export function ErrorMessage({ error, onRetry }) {
  return (
    <div className="state error" role="alert">
      <p>{errorText(error)}</p>
      {onRetry && <button onClick={onRetry}>Try again</button>}
    </div>
  );
}

export const Empty = ({ title, children }) => (
  <div className="state empty"><strong>{title}</strong>{children && <div>{children}</div>}</div>
);