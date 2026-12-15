import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

export function isAdminUser(
  user: { email?: string; user_metadata?: Record<string, unknown> } | null | undefined
) {
  if (!user) return false;
  return (
    Boolean((user.user_metadata as any)?.is_admin) ||
    user.email === "seanyves138@gmail.com"
  );
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setBusy(false);

    if (authError) return setError(authError.message);

    if (!isAdminUser(data.user)) {
      await supabase.auth.signOut();
      return setError("This account does not have admin access.");
    }

    navigate("/admin", { replace: true });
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
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </label>

            {error && <p className="form-error">{error}</p>}

            <button
              className="btn btn-primary auth-submit"
              type="submit"
              disabled={busy}
            >
              {busy ? "Signing in…" : "🛡️ Admin Log In"}
            </button>
          </form>

          <div className="auth-links">
            <p className="auth-switch">
              Not an admin? <Link to="/explore">Back to SuroyX</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}