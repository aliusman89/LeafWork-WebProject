// Loading, error and empty states used across the app.
export const Loading = ({ text = 'Loading…' }) => <div className="state" role="status"><span className="spinner" aria-hidden="true" /> {text}</div>;
export const ErrorBox = ({ message, onRetry }) => (
  <div className="state error-state" role="alert"><p>{message}</p>{onRetry && <button type="button" className="btn btn-secondary" onClick={onRetry}>Try again</button>}</div>
);
export const Empty = ({ children }) => <div className="empty"><p>{children}</p></div>;
