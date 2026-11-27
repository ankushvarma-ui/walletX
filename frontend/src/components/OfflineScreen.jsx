import { Link } from "react-router-dom";

export default function OfflineScreen({ onRetry, isChecking }) {
  return (
    <main className="startup">
      <section className="startup-card" aria-labelledby="offline-title">
        <Link className="startup-brand" to="/">Wallet<span>X</span></Link>
        <h1 id="offline-title">Your wallet is temporarily unavailable</h1>
        <p role="status">WalletX will retry automatically.</p>
        <div className="startup-actions">
          <button className="btn btn-primary" onClick={onRetry} disabled={isChecking}>
            {isChecking ? "Connecting…" : "Retry now"}
          </button>
          <Link className="btn btn-light" to="/">Back to home</Link>
        </div>
      </section>
    </main>
  );
}
