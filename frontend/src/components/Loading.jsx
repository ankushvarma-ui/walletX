export default function Loading({ message = "Loading…" }) {
  return (
    <div className="wallet-loading" role="status">
      <span className="spinner-border" aria-hidden="true" />
      <p className="mb-0">{message}</p>
    </div>
  );
}
