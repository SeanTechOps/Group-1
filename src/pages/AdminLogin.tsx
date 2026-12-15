import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

export const ADMIN_EMAILS = [
  "seanyves138@gmail.com",
  "thomasaguilar@gmail.com",
];

export function isAdminUser(
  user: { email?: string; user_metadata?: Record<string, unknown> } | null | undefined
) {
  if (!user) return false;
  const email = (user.email || "").trim().toLowerCase();
  return (
    Boolean((user.user_metadata as any)?.is_admin) ||
    ADMIN_EMAILS.includes(email)
  );
}

function playSuccessChime() {
  try {
    const AudioCtx =
      window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.13;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.24);
    });
    setTimeout(() => ctx.close(), 600);
  } catch {
    /* ignore */
  }
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);

    if (authError) return setError(authError.message);

    if (!isAdminUser(data.user)) {
      await supabase.auth.signOut();
      return setError("This account does not have admin access.");
    }

    playSuccessChime();
    if ("vibrate" in navigator) navigator.vibrate([40, 60, 40]);
    setSuccess(true);

    setTimeout(() => {
      navigate("/admin", { replace: true });
    }, 1100);
  }

  return (
    <div className="admin-standalone">
      <div className="auth-page" style={{ flex: 1 }}>
        <div className="auth-card admin-login">
          <div className="auth-hero">
            <div className="auth-badge">🛡️</div>
            <h1>SuroyX Admin</h1>
            <p>Sign in with an administrator account to open the dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <label className="field">
              <span>Email Address</span>
              <input
                type="email"
                placeholder="Admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="username"
              />
            </label>

            <label className="field">
              <span>Password</span>
              <div className="password-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.77 21.77 0 0 1-3.17 4.39" />
                      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>
            </label>

            {error && <p className="form-error">{error}</p>}

            <button
              className="btn btn-primary auth-submit"
              type="submit"
              disabled={busy || success}
            >
              {busy ? "Signing in…" : "🛡️ Admin Log In"}
            </button>
          </form>

          <div className="auth-links">
            <p className="auth-switch">
              Not an admin? <Link to="/login">Go to the main app</Link>
            </p>
          </div>
        </div>
      </div>

      {success && (
        <div className="confirm-overlay" role="alertdialog" aria-modal="true">
          <div className="confirm-box">
            <div className="confirm-icon success">✓</div>
            <h3>Successfully logged in!</h3>
            <p>Redirecting to the Admin Dashboard…</p>
          </div>
        </div>
      )}
    </div>
  );
}