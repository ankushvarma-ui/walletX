import { useEffect } from "react";
import { Link } from "react-router-dom";
import useBackendStatus from "../../hooks/useBackendStatus";
import OfflineScreen from "../../components/OfflineScreen";
import "./Startup.css";

export default function Startup({ ready }) {
  const { message, retry, isOnline, isOffline, isChecking } = useBackendStatus();

  useEffect(() => {
    if (isOnline) ready();
  }, [isOnline, ready]);

  if (isOffline) return <OfflineScreen onRetry={retry} isChecking={isChecking} />;

  return (
    <main className="startup">
      <section className="startup-card" aria-labelledby="startup-title">
        <Link className="startup-brand" to="/">Wallet<span>X</span></Link>
        <h1 id="startup-title">Connecting to your wallet</h1>
        <div className="startup-status" role="status">
          <span className="spinner-border spinner-border-sm" aria-hidden="true" />
          {message}
        </div>
      </section>
    </main>
  );
}
