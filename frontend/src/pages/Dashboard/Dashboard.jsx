import { useEffect, useState, useRef, useCallback } from "react";
import { NavLink } from "react-router-dom";
import { animate } from "animejs";

import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";
import { walletApi } from "../../services/api";
import { money } from "../../utils/format";
import WalletVault from "../../components/WalletVault";

import "./Dashboard.css";

const previewEntries = [
  { transaction: "WX48210", description: "Aarav Mehta", debit: "2400", date: "2026-11-27T14:41:00+05:30" },
  { transaction: "WX72354", description: "Salary top-up", credit: "12500", date: "2026-11-26T09:02:00+05:30" },
  { transaction: "WX91027", description: "Sana Kapoor", debit: "850", date: "2026-11-23T18:18:00+05:30" },
];
const previewActivity = {
  days: Array.from({ length: 7 }, (_, i) => ({
    day: `2026-11-${23 + i}`, credit: i === 3 ? 12500 : 0, debit: i === 0 ? 850 : i === 4 ? 2400 : 0,
  })),
  totalIn: 12500, totalOut: 3250,
};

export default function Dashboard({ preview = false }) {
  const { user, wallet, fetchWallet } = useAuth();
  const { notifications, unreadCount } = useNotifications();

  const [activity, setActivity] = useState(preview ? previewActivity : null);
  const [entries, setEntries] = useState(preview ? previewEntries : []);
  const [loading, setLoading] = useState(!preview);
  const [error, setError] = useState("");
  const [pinSet, setPinSet] = useState(null);
  const [recentType, setRecentType] = useState("all");
  const [hideBalance, setHideBalance] = useState(() => localStorage.getItem("walletx.hideBalance") === "true");
  const activeDateStr = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" });

  const contentRef = useRef(null);

  const loadData = useCallback(() => {
    setLoading(true);
    void fetchWallet();

    Promise.all([walletApi.ledger({ limit: 6 }), walletApi.weekly()])
      .then(([r, weekly]) => {
        setActivity(weekly.data);
        const list = r.data?.entries || [];
        setEntries(list);
        setError("");
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));

    walletApi
      .pinStatus()
      .then((r) => setPinSet(Boolean(r?.data?.pinSet)))
      .catch(() => setPinSet(null));
  }, [fetchWallet]);

  useEffect(() => {
    if (!preview) loadData();
  }, [loadData, preview]);

  // Anime.js entrance animation
  useEffect(() => {
    if (!contentRef.current) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    animate(contentRef.current.querySelectorAll(".dashboard-card-anim"), {
      opacity: [0, 1],
      translateY: [12, 0],
      delay: (el, i) => i * 45,
      duration: 320,
      ease: "outQuad",
    });
  }, []);

  const balanceKnown = wallet.balance !== null && wallet.balance !== undefined;
  const displayBalance = preview ? money(50000) : balanceKnown ? money(wallet.balance) : "Unavailable";
  const firstName = user?.name ? user.name.split(" ")[0] : "Member";
  const displayWalletId = wallet.walletId || "—";

  const chartDays = activity?.days || [];
  const peakVolume = Math.max(1, ...chartDays.flatMap(day => [Number(day.credit), Number(day.debit)]));

  const recentEntries = entries.filter(entry => recentType === "all" ||
    (recentType === "credit" ? entry.credit != null : entry.debit != null));

  return (
    <div ref={contentRef} className="dashboard-page-container">
      {/* 1. TOP HEADER & GREETING */}
      <header className="dashboard-header-row dashboard-card-anim">
        <div className="dashboard-greeting-col">
          <h1 className="dashboard-greeting-title">{preview ? "Wallet overview" : `Namaste, ${firstName}`}</h1>
          <p className="dashboard-greeting-subtext">
            {preview ? "Explore a sample wallet or sign in to open yours." : `${activeDateStr} • Wallet ${displayWalletId} • ${wallet.status || "Loading…"}`}
          </p>
        </div>

        {preview ? <NavLink to="/register" className="btn-dash-topup">Create a wallet ↗</NavLink> : <div className="dashboard-header-actions">
          <NavLink to="/statement" className="btn-dash-outline">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Statement
          </NavLink>
          <NavLink to="/receive" className="btn-dash-topup">
            + Receive funds
          </NavLink>
        </div>}
      </header>

      {error && <div className="alert alert-danger mb-3">{error}</div>}

      {/* 2. MAIN 2-COLUMN GRID */}
      <div className="dashboard-main-grid">
        {/* LEFT COLUMN: Balance Card & Recent Transactions */}
        <div className="dashboard-col-left">
          {/* AVAILABLE BALANCE CARD */}
          <section className="dashboard-balance-card dashboard-card-anim">
            <div className="dbc-content-side">
              <div className="dbc-header-row">
                <span className="dbc-label">{preview ? "SAMPLE BALANCE" : "AVAILABLE BALANCE"} • INR</span>
                <button
                  type="button"
                  className="dbc-eye-btn"
                  onClick={() => setHideBalance(!hideBalance)}
                  title={hideBalance ? "Show balance" : "Hide balance"}
                >
                  {hideBalance ? "Show balance" : "Hide balance"}
                </button>
              </div>

              <div className="dbc-amount-display">
                <strong className="tabular-nums">
                  {hideBalance ? "••••••••" : displayBalance}
                </strong>
              </div>

              <p className="dbc-micro-subtext">
                {preview ? "Sample wallet · Virtual rupees" : `Virtual wallet · ${displayWalletId}`}
              </p>

              <div className="dbc-action-buttons">
                <NavLink to="/send" className="btn-dbc-send">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                  Send money
                </NavLink>

                <NavLink to="/receive" className="btn-dbc-receive">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="7" />
                    <rect x="14" y="3" width="7" height="7" />
                    <rect x="14" y="14" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" />
                  </svg>
                  Receive
                </NavLink>

                {!preview && <button
                  type="button"
                  className="btn-dbc-refresh"
                  onClick={loadData}
                  title="Refresh wallet balance"
                >
                  ⇄
                </button>}
              </div>
            </div>

            {/* 3D Gold Coin with ₹ */}
            <div className="dbc-coin-side">
              <div className="vault-medallion" aria-hidden="true">
                <div className="vault-token"><b>₹</b><span>WalletX</span></div>
              </div>
              <WalletVault />
            </div>
          </section>

          {/* RECENT TRANSACTIONS FEED (Strictly real database entries) */}
          <section className="dashboard-transactions-card dashboard-card-anim">
            <div className="dtc-header">
              <h2>Recent transactions</h2>
              <NavLink to="/transactions" className="dtc-viewall-link">
                View all →
              </NavLink>
            </div>

            <div className="dtc-filters" aria-label="Recent transaction type">
              {["all", "credit", "debit"].map(type => (
                <button key={type} type="button" className="wallet-filter" aria-pressed={recentType === type}
                  onClick={() => setRecentType(type)}>{{ all: "All", credit: "Credits", debit: "Debits" }[type]}</button>
              ))}
            </div>
            <div className="dtc-list">
              {loading ? (
                <div className="py-4 text-center text-muted">
                  <small>Loading transactions…</small>
                </div>
              ) : recentEntries.length > 0 ? (
                recentEntries.map((tx, idx) => {
                  const isDebit = tx.debit !== null && tx.debit !== undefined;
                  const amt = isDebit ? tx.debit : tx.credit;
                  const formattedAmt = money(amt);
                  const dateStr = tx.date
                    ? new Date(tx.date).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Recent";

                  return (
                    <div key={tx.transaction || idx} className="dtc-item">
                      <div className={`dtc-dir-icon ${isDebit ? "debit" : "credit"}`}>
                        {isDebit ? "↗" : "↙"}
                      </div>

                      <div className="dtc-info">
                        <strong>
                          {tx.description || (isDebit ? "Payment sent" : "Payment received")}
                        </strong>
                        <small>
                          {dateStr} • TXN #{String(tx.transaction || "").slice(0, 8)}
                        </small>
                      </div>

                      <div className="dtc-meta text-end">
                        <strong className={`dtc-amt ${isDebit ? "debit" : "credit"}`}>
                          {isDebit ? `– ${formattedAmt}` : `+ ${formattedAmt}`}
                        </strong>
                        <div className="dtc-status-line">
                          <span className="dtc-dot completed" />
                          <small>Completed</small>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                /* Honest Empty State when database has 0 transactions */
                <div className="py-4 text-center text-muted">
                  <p className="mb-1 fw-semibold">No matching transactions.</p>
                  <small>Send or receive money to see it here.</small>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: Quick Actions, Health Alert, Weekly Chart, Notifications */}
        <div className="dashboard-col-right">
          {/* QUICK ACTIONS CARD */}
          <section className="dashboard-side-card dashboard-card-anim">
            <h3 className="side-card-title">
              <span className="side-title-icon">⚡</span> Quick actions
            </h3>

            <div className="quick-actions-4col">
              <NavLink to="/send" className="qa-item">
                <div className="qa-icon-circle blue">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22 2 15 22 11 13 2 9 22 2" />
                  </svg>
                </div>
                <span>Send</span>
              </NavLink>

              <NavLink to="/receive" className="qa-item">
                <div className="qa-icon-circle cyan">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="3" width="7" height="7" />
                    <rect x="14" y="3" width="7" height="7" />
                    <rect x="14" y="14" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" />
                  </svg>
                </div>
                <span>Receive</span>
              </NavLink>

              <NavLink to="/statement" className="qa-item">
                <div className="qa-icon-circle indigo">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                </div>
                <span>Receipt</span>
              </NavLink>

              <NavLink to="/security" className="qa-item">
                <div className="qa-icon-circle rose">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="2" x2="12" y2="22" />
                    <line x1="2" y1="12" x2="22" y2="12" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </div>
                <span>Freeze</span>
              </NavLink>
            </div>
          </section>

          {/* WALLET HEALTHY CARD (Accurate Session Count) */}
          <section className="dashboard-health-card dashboard-card-anim">
            <span className="health-shield-icon">🛡️</span>
            <div>
              <strong>Wallet security</strong>
              <span>
                {preview ? " Sign in to manage your UPI PIN and wallet freeze." : pinSet === null ? " PIN status unavailable • " : pinSet ? " PIN set • " : " Set UPI PIN in Security • "}
                {!preview && (wallet.status ?? "Wallet status unavailable")}
              </span>
            </div>
          </section>

          {/* THIS WEEK CHART (Real database calculations) */}
          <section className="dashboard-side-card dashboard-week dashboard-card-anim">
            <h3 className="side-card-title">This week</h3>

            <div className="chart-bars-row">
              {chartDays.map(day => (
                <div className="chart-bar-col" key={day.day} title={`${day.day}: in ${money(day.credit)}, out ${money(day.debit)}`}>
                  <div className="c-bar inflow" style={{ height: `${100 * Number(day.credit) / peakVolume}%` }} />
                  <div className="c-bar outflow" style={{ height: `${100 * Number(day.debit) / peakVolume}%` }} />
                  <small>{new Date(day.day).toLocaleDateString("en-IN", { weekday: "narrow", timeZone: "UTC" })}</small>
                </div>
              ))}
            </div>

            <div className="chart-footer-totals">
              <span className="total-in">In {activity ? money(activity.totalIn) : "—"}</span>
              <span className="total-out">Out {activity ? money(activity.totalOut) : "—"}</span>
            </div>
          </section>

          {/* NOTIFICATIONS PREVIEW CARD (Strictly real database notifications) */}
          <section className="dashboard-side-card dashboard-card-anim">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="side-card-title m-0">Notifications</h3>
              <span className="notif-badge-pill">
                {unreadCount > 0 ? `${unreadCount} new` : "0 new"}
              </span>
            </div>

            <div className="side-notif-list">
              {notifications.length > 0 ? (
                notifications.slice(0, 3).map((n) => (
                  <div key={n.id} className="side-notif-row">
                    <span
                      className={`notif-dot ${
                        n.type?.includes("FAIL")
                          ? "red"
                          : n.type?.includes("SECURITY")
                          ? "blue"
                          : "green"
                      }`}
                    />
                    <p>{n.title}</p>
                  </div>
                ))
              ) : (
                <p className="text-muted small m-0 py-2">No notifications yet.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
