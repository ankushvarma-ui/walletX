import { useState, useEffect, useRef } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { animate } from "animejs";

import { useAuth } from "../../context/AuthContext";
import { walletApi } from "../../services/api";
import Coin3D from "../../components/Coin3D";
import Alert from "../../components/Alert";

import LockerLogin from "./LockerLogin";
import "./AuthPage.css";

export default function AuthPage({ register: isRegister }) {
  const navigate = useNavigate();
  const requestedPath = useLocation().state?.returnTo;
  const returnTo = /^\/(dashboard|send|receive|transactions|statement|profile|security|wallet-security|notifications)(\?|$)/.test(requestedPath) ? requestedPath : "/dashboard";
  const { login, register, user, loading } = useAuth();
  const formRef = useRef(null);

  const [rememberIdentity, setRememberIdentity] = useState(() => Boolean(localStorage.getItem("walletx.loginIdentity")));
  const [form, setForm] = useState({
    name: "",
    emailOrPhone: isRegister ? "" : localStorage.getItem("walletx.loginIdentity") || "",
    email: "",
    phoneNumber: "",
    password: "",
    upiPin: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      navigate(returnTo, { replace: true });
    }
  }, [user, loading, navigate, returnTo]);

  // Anime.js form card entrance animation
  useEffect(() => {
    if (!formRef.current) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    const anim = animate(formRef.current, {
      opacity: [0, 1],
      translateY: [16, 0],
      duration: 350,
      ease: "outQuad",
    });

    return () => {
      if (anim && typeof anim.cancel === "function") anim.cancel();
    };
  }, [isRegister]);

  // Password validation checks
  const hasMinLength = form.password.length >= 8;
  const hasNumber = /\d/.test(form.password);
  const hasSymbol = /[^A-Za-z0-9]/.test(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);

    try {
      if (isRegister) {
        if (!form.name.trim()) throw new Error("Full name is required.");
        if (!form.phoneNumber.trim()) throw new Error("Phone number is required.");
        if (!form.email.trim()) throw new Error("Email address is required.");
        if (!form.password) throw new Error("Password is required.");
        if (!hasMinLength) throw new Error("Password must be at least 8 characters.");

        // Register user
        await register({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          phoneNumber: form.phoneNumber.trim().replace(/\s+/g, ""),
          password: form.password,
        });

        // If user provided a 6-digit UPI PIN, log in and set it immediately
        if (form.upiPin.length === 6) {
          try {
            await login({
              email: form.email.trim().toLowerCase(),
              password: form.password,
            });

            await walletApi.setPin({
              currentPassword: form.password,
              upiPin: form.upiPin,
              confirmUpiPin: form.upiPin,
            });

            navigate(returnTo);
            return;
          } catch (err) {
            setNotice("Account created. Finish PIN setup in Security after signing in.");
            setError(err.message);
            return;
          }
        }

        setNotice("Wallet created successfully! Redirecting to login…");
        setTimeout(() => navigate("/login"), 900);
      } else {
        const identifier = form.emailOrPhone.trim();
        if (!identifier) throw new Error("Please enter your email or phone number.");
        if (!form.password) throw new Error("Please enter your password.");

        await login({
          email: identifier.toLowerCase(),
          password: form.password,
        });

        if (rememberIdentity) localStorage.setItem("walletx.loginIdentity", identifier);
        navigate(returnTo);
      }
    } catch (err) {
      setError(err.message || "Authentication failed. Please check your credentials.");
    } finally {
      setBusy(false);
    }
  };

  if (!isRegister) {
    return <LockerLogin form={form} setForm={setForm} busy={busy} error={error}
      showPassword={showPassword} togglePassword={() => setShowPassword(!showPassword)}
      remember={rememberIdentity} onRemember={checked => {
        setRememberIdentity(checked);
        if (!checked) localStorage.removeItem("walletx.loginIdentity");
      }} onSubmit={handleSubmit} />;
  }

  return (
    <main className="auth-split-layout" data-bs-theme="dark">
      {/* LEFT BRAND PANEL (Matches Login.png and Register.png) */}
      <section className="auth-brand-panel">
        <NavLink className="auth-brand-logo" to="/">
          <div className="auth-logo-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <rect x="2" y="5" width="20" height="15" rx="3" fill="#2563eb" />
              <path
                d="M17 12.5C17 11.6716 17.6716 11 18.5 11H22V14H18.5C17.6716 14 17 13.3284 17 12.5Z"
                fill="#ffffff"
              />
            </svg>
          </div>
          <span className="auth-logo-text">WalletX</span>
        </NavLink>

        <div className="auth-coin-showcase">
          <Coin3D size={200} interactive={true} spinSpeed={0.015} />

          <h2 className="auth-showcase-title">Your virtual rupee wallet.</h2>
          <p className="auth-showcase-lead">Send, receive and track virtual money with WalletX.</p>
        </div>

        <div className="auth-brand-footer">
          WalletX · Virtual money
        </div>
      </section>

      {/* RIGHT FORM PANEL (Matches Login.png and Register.png) */}
      <section className="auth-form-panel">
        <div ref={formRef} className="auth-form-container">
          <header className="auth-form-header">
            <h1 className="auth-form-title">
              Create your wallet
            </h1>
            <p className="auth-form-subtitle">
              Use your email and mobile number to get started.
            </p>
          </header>

          {error && <Alert>{error}</Alert>}
          {notice && <div className="alert alert-success">{notice}</div>}

          <form onSubmit={handleSubmit} noValidate>
                <div className="auth-row-2col">
                  <div className="auth-field">
                    <label htmlFor="reg-name">Full name</label>
                    <input
                      id="reg-name"
                      type="text"
                      className="auth-input"
                      placeholder="Aarav Mehta"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="auth-field">
                    <label htmlFor="reg-phone">Phone</label>
                    <div className="auth-input-wrapper">
                      <input
                        id="reg-phone"
                        type="tel"
                        className="auth-input"
                        placeholder="10-digit mobile number"
                        value={form.phoneNumber}
                        onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                        required
                      />
                      {form.phoneNumber.trim().length >= 10 && (
                        <span className="auth-input-success-icon">✓</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="auth-field">
                  <label htmlFor="reg-email">Email</label>
                  <input
                    id="reg-email"
                    type="email"
                    className="auth-input"
                    placeholder="you@example.in"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>

                <div className="auth-row-2col">
                  <div className="auth-field">
                    <label htmlFor="reg-password">Password</label>
                    <div className="auth-input-wrapper">
                      <input
                        id="reg-password"
                        type={showPassword ? "text" : "password"}
                        className="auth-input"
                        placeholder="••••••••"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                        required
                      />
                      <button
                        type="button"
                        className="auth-eye-btn"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>

                  <div className="auth-field">
                    <label>Set UPI PIN (4–6 digits)</label>
                    <div className="auth-pin-boxes">
                      {[0, 1, 2, 3, 4, 5].map((idx) => {
                        const digit = form.upiPin[idx];
                        return (
                          <div
                            key={idx}
                            className={`auth-pin-box ${digit ? "filled" : ""}`}
                          >
                            {digit ? "•" : ""}
                          </div>
                        );
                      })}
                    </div>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      className="auth-pin-hidden-input"
                      value={form.upiPin}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "");
                        setForm({ ...form, upiPin: val });
                      }}
                      placeholder="Enter 6-digit PIN"
                    />
                  </div>
                </div>

                {/* Password strength indicators */}
                <div className="auth-strength-chips">
                  <span className={`auth-chip ${hasMinLength ? "valid" : ""}`}>
                    {hasMinLength ? "✓" : "✗"} 8+ chars
                  </span>
                  <span className={`auth-chip ${hasNumber ? "valid" : ""}`}>
                    {hasNumber ? "✓" : "✗"} Number
                  </span>
                  <span className={`auth-chip ${hasSymbol ? "valid" : ""}`}>
                    {hasSymbol ? "✓" : "✗"} Symbol
                  </span>
                </div>
            <button
              type="submit"
              className="auth-submit-btn"
              disabled={busy}
            >
              {busy
                ? isRegister
                  ? "Creating wallet…"
                  : "Logging in securely…"
                : isRegister
                ? "Create virtual wallet"
                : "Log in securely"}
            </button>
          </form>

          <footer className="auth-form-footer">
            <div className="auth-switch-links">
              {isRegister ? (
                <span>
                  Already have an account?{" "}
                  <NavLink to="/login" className="auth-link">
                    Log in
                  </NavLink>
                </span>
              ) : (
                <>
                  <span>
                    New to WalletX?{" "}
                    <NavLink to="/register" className="auth-link">
                      Create account
                    </NavLink>
                  </span>

                </>
              )}
            </div>


          </footer>
        </div>
      </section>
    </main>
  );
}
