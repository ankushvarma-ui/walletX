import { useState, useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import { animate } from "animejs";

import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";
import { walletApi } from "../../services/api";
import { money, paise, decimalAmount } from "../../utils/format";
import Alert from "../../components/Alert";

import "./Send.css";

const PRESET_AMOUNTS = [100, 500, 1000, 2000, 5000];

export default function Send() {
  const { wallet, fetchWallet } = useAuth();
  const { showToast, refreshNotifications } = useNotifications();

  // Mode: "walletId" vs "phone"
  const [lookupMode, setLookupMode] = useState("walletId");

  // Inputs
  const [receiverWalletId, setReceiverWalletId] = useState("");
  const [receiverPhone, setReceiverPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [upiPin, setUpiPin] = useState("");

  // Verified Recipient (starts null, populated from database)
  const [recipient, setRecipient] = useState(null);

  // Stepper: 1 (Find), 2 (Verify), 3 (Amount), 4 (PIN), 5 (Done)
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [successData, setSuccessData] = useState(null);


  const pinField = useRef(null);
  useEffect(() => { if (step === 4) pinField.current?.focus(); }, [step]);

  const containerRef = useRef(null);

  useEffect(() => {
    void fetchWallet();
  }, [fetchWallet]);

  // Anime.js transition on step change
  useEffect(() => {
    if (!containerRef.current) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    animate(containerRef.current, {
      opacity: [0, 1],
      translateY: [10, 0],
      duration: 280,
      ease: "outQuad",
    });
  }, [step]);

  // Balance calculation
  const available = paise(wallet.balance);
  const requested = paise(amount);
  const numericAmount = Number(amount) || 0;
  const balanceAfter = available !== null && requested !== null && available >= requested
    ? decimalAmount(available - requested) : null;

  // Real database lookup by phone number
  const handlePhoneLookup = async (e) => {
    e?.preventDefault();
    setError("");
    const cleanPhone = receiverPhone.trim().replace(/\s+/g, "");

    if (!cleanPhone || !/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setBusy(true);
    try {
      const res = await walletApi.findRecipient(cleanPhone);
      if (res?.recipient) {
        setRecipient({
          name: res.recipient.name,
          walletId: res.recipient.walletId,
          phoneNumber: res.recipient.phoneNumber,
          verified: true,
        });
        setReceiverWalletId(res.recipient.walletId);
        setStep(3); // Advance to amount
      } else {
        throw new Error("No WalletX account found for this phone number.");
      }
    } catch (err) {
      setError(err.message || "Recipient not found in database.");
    } finally {
      setBusy(false);
    }
  };

  // Direct Wallet ID verification
  const handleWalletIdSubmit = (e) => {
    e?.preventDefault();
    setError("");
    const cleanId = receiverWalletId.trim().toUpperCase();

    if (!cleanId || cleanId.length < 6) {
      setError("Please enter a valid Wallet ID (e.g. WX...).");
      return;
    }

    if (cleanId === wallet.walletId) {
      setError("Cannot transfer money to your own wallet.");
      return;
    }

    setRecipient({
      name: "WalletX Recipient",
      walletId: cleanId,
      phoneNumber: null,
      verified: false,
    });
    setStep(3);
  };

  const handleKeypadPress = (val) => {
    if (val === "backspace") {
      setUpiPin((p) => p.slice(0, -1));
    } else if (upiPin.length < 6) {
      setUpiPin((p) => p + val);
    }
  };

  // Execute transfer
  const handleExecuteTransfer = async () => {
    setError("");

    if (!requested) {
      setError("Please enter a valid transfer amount.");
      return;
    }



    if (upiPin.length !== 6) {
      setError("Please enter your complete UPI PIN.");
      return;
    }

    const targetWalletId = recipient?.walletId || receiverWalletId.trim();
    if (!targetWalletId) {
      setError("Recipient wallet ID is required.");
      return;
    }

    setBusy(true);

    try {
      const storageKey = "walletx.transfer." + wallet.walletId;
      const intent = JSON.stringify([targetWalletId, amount]);
      const pending = JSON.parse(sessionStorage.getItem(storageKey) || "null");
      const key = pending?.intent === intent ? pending.key : crypto.randomUUID();
      sessionStorage.setItem(storageKey, JSON.stringify({ intent, key }));
      const res = await walletApi.transfer(
        {
          receiverWalletId: targetWalletId,
          amount,
          upiPin,
        },
        key
      );

      const txResult = res.data || res;
      setSuccessData(txResult);

      // Refresh wallet & notification state
      sessionStorage.removeItem(storageKey);
      setUpiPin("");
      void fetchWallet();
      void refreshNotifications();

      showToast({
        variant: "success",
        title: "Transfer Completed",
        message: `₹${numericAmount} sent to ${targetWalletId}`,
      });

      setStep(5); // Done
    } catch (err) {
      setError(err.message || "Money transfer failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="send-money-page">
      {/* HEADER */}
      <header className="send-page-header">
        <h1 className="send-page-title">Send money</h1>
        <p className="send-page-subtitle">
          Available balance {available === null ? "unavailable" : money(wallet.balance)} • Protected by backend idempotency guarantees.
        </p>
      </header>

      {/* STEPPER BAR */}
      <div className="send-stepper-bar">
        <div className={`step-item ${step >= 1 ? "completed" : ""}`}>
          <div className="step-circle">{step > 1 ? "✓" : "1"}</div>
          <span>Find</span>
        </div>
        <div className={`step-connector ${step >= 2 ? "active" : ""}`} />

        <div className={`step-item ${step >= 2 ? "completed" : ""}`}>
          <div className="step-circle">{step > 2 ? "✓" : "2"}</div>
          <span>Verify</span>
        </div>
        <div className={`step-connector ${step >= 3 ? "active" : ""}`} />

        <div className={`step-item ${step === 3 ? "active" : step > 3 ? "completed" : ""}`}>
          <div className="step-circle">{step > 3 ? "✓" : "3"}</div>
          <span>Amount</span>
        </div>
        <div className={`step-connector ${step >= 4 ? "active" : ""}`} />

        <div className={`step-item ${step === 4 ? "active" : step > 4 ? "completed" : ""}`}>
          <div className="step-circle">{step > 4 ? "✓" : "4"}</div>
          <span>PIN</span>
        </div>
        <div className={`step-connector ${step >= 5 ? "active" : ""}`} />

        <div className={`step-item ${step === 5 ? "completed" : ""}`}>
          <div className="step-circle">{step === 5 ? "✓" : "5"}</div>
          <span>Done</span>
        </div>
      </div>

      {error && <Alert>{error}</Alert>}

      {/* 2-COLUMN MAIN CONTENT */}
      <div ref={containerRef} className="send-main-grid">
        {/* LEFT COLUMN: Input form / Amount / Done */}
        <div className="send-left-card">
          {step === 5 ? (
            /* STEP 5: SUCCESS RECEIPT */
            <div className="send-success-view">
              <div className="success-icon-badge">✓</div>
              <h2>Money sent successfully!</h2>
              <p className="success-amount-display">{money(successData.amount)}</p>
              <p className="success-recipient-lead">
                Sent to <strong>{recipient?.name}</strong> ({recipient?.walletId})
              </p>

              <div className="success-meta-box">
                <div className="smb-row">
                  <span>Transaction ID</span>
                  <code>{successData?.transactionId || "Confirmed"}</code>
                </div>
                <div className="smb-row">
                  <span>Status</span>
                  <span className="badge-completed">• Completed</span>
                </div>
                <div className="smb-row">
                  <span>Date & Time</span>
                  <span>{new Date(successData.createdAt).toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div className="success-actions-row">
                <NavLink to="/dashboard" className="btn-send-primary">
                  Back to Dashboard
                </NavLink>
                <NavLink to="/transactions" className="btn-send-secondary">
                  View in Transactions
                </NavLink>
              </div>
            </div>
          ) : (
            /* STEPS 1-4: TRANSFER WORKFLOW */
            <>
              <fieldset disabled={step === 4 || busy}>
              {/* Wallet ID vs Phone Tabs */}
              <div className="send-mode-tabs">
                <button
                  type="button"
                  className={`send-tab-btn ${lookupMode === "walletId" ? "active" : ""}`}
                  onClick={() => { setLookupMode("walletId"); setRecipient(null); setStep(1); }}
                >
                  Wallet ID
                </button>
                <button
                  type="button"
                  className={`send-tab-btn ${lookupMode === "phone" ? "active" : ""}`}
                  onClick={() => { setLookupMode("phone"); setRecipient(null); setStep(1); }}
                >
                  Phone number
                </button>
              </div>

              {/* Mode Input Forms */}
              {lookupMode === "phone" ? (
                <form onSubmit={handlePhoneLookup} className="send-lookup-form">
                  <div className="send-field-group">
                    <label htmlFor="recipient-phone">Registered phone number</label>
                    <div className="d-flex gap-2">
                      <input
                        id="recipient-phone" type="tel"
                        className="send-text-input"
                        placeholder="10-digit phone (e.g. 9820012345)"
                        value={receiverPhone}
                        onChange={(e) => { setReceiverPhone(e.target.value); setRecipient(null); setStep(1); }}
                      />
                      <button type="submit" className="btn-lookup-phone" disabled={busy}>
                        {busy ? "Finding…" : "Verify"}
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleWalletIdSubmit} className="send-lookup-form">
                  <div className="send-field-group">
                    <label htmlFor="recipient-id">Wallet ID</label>
                    <div className="d-flex gap-2">
                      <input
                        type="text"
                        className="send-text-input"
                        id="recipient-id" placeholder="Enter wallet ID"
                        value={receiverWalletId}
                        onChange={(e) => { setReceiverWalletId(e.target.value); setRecipient(null); }}
                      />
                      <button type="submit" className="btn-lookup-phone">
                        Continue
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Verified Recipient Card (shown when verified) */}
              {recipient && (
                <div className="send-verified-card">
                  <div className="recipient-avatar">
                    {recipient.name ? recipient.name.charAt(0).toUpperCase() : "R"}
                  </div>
                  <div className="recipient-info">
                    <div className="recipient-name-row">
                      <strong>{recipient.name}</strong>
                      {recipient.verified && <span className="recipient-badge-verified">• Verified</span>}
                    </div>
                    <small>
                      {recipient.walletId}{recipient.phoneNumber && ` • ${recipient.phoneNumber}`}
                    </small>
                  </div>
                  <div className="recipient-check-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                  </div>
                </div>
              )}

              {/* Amount Input */}
              <div className="send-amount-section">
                <label htmlFor="transfer-amount" className="amount-label">Amount (INR)</label>
                <div className="amount-input-box">
                  <span className="currency-symbol">₹</span>
                  <input
                    inputMode="decimal"
                    type="number"
                    min="0.01" step="0.01"
                    id="transfer-amount" className="amount-number-input"
                    placeholder="0"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />

                </div>

                {/* Preset Chips */}
                <div className="preset-amount-chips">
                  {PRESET_AMOUNTS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={`chip-btn ${numericAmount === p ? "active" : ""}`}
                      onClick={() => setAmount(String(p))}
                    >
                      ₹{p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fee Breakdown Card */}
              <div className="send-breakdown-card">
                <div className="breakdown-row">
                  <span>Transfer amount</span>
                  <strong>{money(amount)}</strong>
                </div>
                <div className="breakdown-row">
                  <span>Platform fee</span>
                  <span className="free-tag">Free • virtual</span>
                </div>
                <div className="breakdown-row total-row">
                  <span>Balance after</span>
                  <strong>{balanceAfter === null ? "—" : money(balanceAfter)}</strong>
                </div>
              </div>

              </fieldset>
              {/* Action Buttons */}
              <div className="send-action-buttons">
                <button
                  type="button"
                  className="btn-send-back"
                  onClick={() => { setUpiPin(""); setStep(step === 4 ? 3 : 1); }}
                  disabled={busy || step <= 1}
                >
                  {step === 4 ? "Edit transfer" : "Back"}
                </button>

                {step !== 4 && (
                  <button
                    type="button"
                    className="btn-send-next"
                    onClick={() => {
                      if (!recipient) {
                        setError("Please enter or verify a recipient first.");
                        return;
                      }
                      if (!requested) {
                        setError("Please enter an amount to transfer.");
                        return;
                      }
                      setStep(4);
                    }}
                    disabled={!requested}
                  >
                    Review & enter UPI PIN →
                  </button>
                )}
              </div>

              <p className="send-security-notice">
                🔒 PIN is never stored, logged, or placed in URLs.
              </p>
            </>
          )}
        </div>

        {/* RIGHT COLUMN: Keypad & Step 4 Preview */}
        {step !== 5 && <div className="send-right-column" data-step={step}>
          <div className="send-pin-keypad-card">
            <h2 className="keypad-title">Review transfer</h2>
            <p className="review-amount">{requested ? money(amount) : "—"}</p>
            <p className="review-recipient">{recipient?.walletId || "Choose a recipient"}</p>
            {step === 4 && <>
              <label htmlFor="transfer-pin">Six-digit UPI PIN</label>
              <input id="transfer-pin" ref={pinField} type="password" inputMode="numeric"
                autoComplete="off" maxLength={6} value={upiPin} disabled={busy}
                onChange={event => setUpiPin(event.target.value.replace(/\D/g, ""))}
                onKeyDown={event => { if (event.key === "Enter" && upiPin.length === 6 && !busy) handleExecuteTransfer(); }} />

            {/* Numeric Keypad */}
            <div className="numeric-keypad-grid">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <button
                  key={n}
                  type="button"
                  className="keypad-btn"
                  onClick={() => handleKeypadPress(String(n))}
                >
                  {n}
                </button>
              ))}
              <div className="keypad-empty-slot" />
              <button
                type="button"
                className="keypad-btn"
                onClick={() => handleKeypadPress("0")}
              >
                0
              </button>
              <button
                type="button"
                className="keypad-btn backspace-btn"
                onClick={() => handleKeypadPress("backspace")}
                title="Backspace"
              >
                ⌫
              </button>
            </div>
            <button className="btn-send-confirm review-submit" type="button" disabled={busy || upiPin.length !== 6} onClick={handleExecuteTransfer}>
              {busy ? "Sending…" : "Confirm and send " + money(amount)}
            </button>
            </>}
          </div>
        </div>}

      </div>
    </div>
  );
}
