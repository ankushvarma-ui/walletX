import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import { useNotifications } from "../../context/NotificationContext";
import "./Profile.css";

export default function Profile() {
  const { user, wallet, fetchWallet, logout } = useAuth();

  const navigate = useNavigate();
  const { subscribeToPushNotifications } = useNotifications();
  const [hideBalance, setHideBalance] = useState(() => localStorage.getItem("walletx.hideBalance") === "true");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);

  async function enablePush() {
    setBusy(true);
    try {
      const result = await subscribeToPushNotifications();
      setFeedback(result.message);
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setFeedback(error.message);
    }
  }

  useEffect(() => {
    if (!wallet.walletId) {
      void fetchWallet();
    }
  }, [wallet.walletId, fetchWallet]);

  const displayName = user?.name || "Member";
  const userInitial = displayName.charAt(0).toUpperCase();
  const displayWalletId = wallet?.walletId || "Loading…";
  const displayEmail = user?.email || "—";
  const displayPhone = user?.phoneNumber || "Not registered";

  // Derive member date from real wallet creation timestamp if present
  let memberSinceStr = "Personal Wallet Account";
  if (wallet?.createdAt || user?.createdAt) {
    try {
      const dt = new Date(wallet?.createdAt || user?.createdAt);
      memberSinceStr = `Member since ${dt.toLocaleDateString("en-IN", {
        month: "short",
        year: "numeric",
      })}`;
    } catch {
      // Fallback
    }
  }

  return (
    <div className="profile-page">
      {/* HEADER */}
      <header className="profile-page-header">
        <h1 className="profile-page-title">Profile &amp; identity</h1>
        <p className="profile-page-subtitle">
          Manage your wallet identity, preferences and security.
        </p>
      </header>

      {/* 2-COLUMN GRID (Matches Profile.png) */}
      <div className="profile-main-grid">
        {/* LEFT COLUMN: MAIN PROFILE CARD */}
        <div className="profile-main-card">
          <div className="pmc-user-header">
            <div className="pmc-avatar">{userInitial}</div>
            <div className="pmc-user-titles">
              <strong className="pmc-user-name">{displayName}</strong>
              <small className="pmc-user-sub">
                {displayWalletId} • {memberSinceStr}
              </small>
            </div>
            <span className="pmc-badge-active">
              • {user?.isActive !== false ? "ACTIVE" : "INACTIVE"}
            </span>
          </div>

          <h2 className="psc-title">Account details</h2>
          <div className="pmc-fields-grid">
            <div className="pmc-field">
              <label>FULL NAME</label>
              <div className="pmc-input-box">
                <span>{displayName}</span>
              </div>
            </div>

            <div className="pmc-field">
              <label>WALLET ID</label>
              <div className="pmc-input-box">
                <span>{displayWalletId}</span>
              </div>
            </div>

            <div className="pmc-field">
              <label>EMAIL</label>
              <div className="pmc-input-box">
                <span>{displayEmail}</span>
              </div>
            </div>

            <div className="pmc-field">
              <label>PHONE</label>
              <div className="pmc-input-box">
                <span>{displayPhone}</span>
              </div>
            </div>
          </div>

        </div>
          <section className="profile-preferences">
            <h2 className="psc-title">App preferences</h2>
            <label className="profile-preference">
              <span>Hide balance by default</span>
              <input type="checkbox" role="switch" checked={hideBalance} onChange={event => {
                setHideBalance(event.target.checked);
                localStorage.setItem("walletx.hideBalance", String(event.target.checked));
              }} />
            </label>
            <div className="profile-preference">
              <span>Push notifications</span>
              <button type="button" className="btn btn-light" onClick={enablePush} disabled={busy}>Enable</button>
            </div>
            {feedback && <p role="status" className="text-muted mt-2 mb-0">{feedback}</p>}
          </section>
        {/* RIGHT COLUMN: Account Status & Need More Control */}
        <div className="profile-right-column">
          {/* Account Status Card (Accurate real session data) */}
          <div className="profile-status-card">
            <h2 className="psc-title">Account status</h2>

            <div className="psc-rows-list">
              <div className="psc-row">
                <span>Wallet</span>
                <strong className={wallet.status === "FROZEN" ? "text-danger" : "text-success"}>
                  {wallet.status || "Unavailable"}
                </strong>
              </div>

              <div className="psc-row">
                <span>Sessions</span>
                <strong>Current device</strong>
              </div>
            </div>
          </div>

          {/* Need More Control Card (Dark Navy) */}
          <div className="profile-control-card">
            <div className="pcc-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <strong className="pcc-title">Wallet security</strong>
            <p className="pcc-sub">
              Freeze, PIN reset and session management live under Security.
            </p>

            <NavLink to="/security" className="btn-pcc-security">
              Manage wallet security
            </NavLink>
            <button type="button" className="btn btn-light profile-signout" onClick={signOut}>Sign out</button>
          </div>
        </div>
      </div>
    </div>
  );
}
