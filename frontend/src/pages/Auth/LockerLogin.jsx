import { NavLink } from "react-router-dom";
import Alert from "../../components/Alert";
import LockerScene from "./LockerScene";
import "./LockerLogin.css";

function LockIcon() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="5" y="10" width="14" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>
  </svg>;
}

export default function LockerLogin({ form, setForm, busy, error, remember, onRemember, onSubmit, showPassword, togglePassword }) {
  return <div className="locker-login">
    <header className="locker-nav"><div className="locker-nav-inner">
      <NavLink className="locker-brand" to="/"><i><LockIcon /></i><strong>Wallet<b>X</b></strong><small>Virtual money</small></NavLink>
      <NavLink to="/register">Create account ↗</NavLink>
    </div></header>
    <main className="locker-main">
      <section className="locker-hero" aria-label="3D wallet locker">
        <div className="locker-stage">
          <LockerScene />
          <span className="locker-tag locker-first"><i /> Digital locker</span>
          <span className="locker-tag locker-last"><LockIcon /> Wallet locked</span>
        </div>
        <div className="locker-caption"><h2>Unlock your cyber vault</h2><p>Drag the dial to rotate your locker.</p></div>
      </section>
      <section className="locker-sheet">
        <div className="locker-grip" />
        <div className="locker-form-heading">
          <i><LockIcon /></i>
          <h1><span className="locker-wide-title">Welcome to Wallet<b>X</b></span><span className="locker-small-title">Unlock Your Vault</span></h1>
          <p>Sign in to access your wallet and balance.</p>
        </div>
        {error && <Alert>{error}</Alert>}
        <form onSubmit={onSubmit}>
          <label htmlFor="login-identity">Email or registered phone</label>
          <div className="locker-field"><span aria-hidden="true">@</span><input id="login-identity" name="username" autoComplete="username" required
            placeholder="Email or mobile number" value={form.emailOrPhone} onChange={e => setForm({ ...form, emailOrPhone: e.target.value })} /></div>
          <label htmlFor="login-password">Passphrase</label>
          <div className="locker-field"><LockIcon /><input id="login-password" required name="password" autoComplete="current-password"
            type={showPassword ? "text" : "password"} placeholder="Enter your password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={togglePassword}>{showPassword ? "Hide" : "Show"}</button>
          </div>
          <label className="locker-remember"><input type="checkbox" checked={remember} onChange={e => onRemember(e.target.checked)} /> Remember my email or phone</label>
          <button className="locker-submit" disabled={busy}><LockIcon />{busy ? "Unlocking…" : "Unlock Vault"}</button>
        </form>
        <div className="locker-divider">Virtual P2P wallet</div>
        <p className="locker-register">First time on WalletX? <NavLink to="/register">Register new wallet</NavLink></p>
      </section>
    </main>
    <footer className="locker-footer"><span>WalletX · Virtual money</span><NavLink to="/">Back to wallet overview →</NavLink></footer>
  </div>;
}
