import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabaseClient";
import { isAdminUser } from "../pages/AdminLogin";

export default function Navbar() {
  const { user, savedIds } = useApp();
  const navigate = useNavigate();
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const admin = isAdminUser(user);

  async function signOutNow() {
    setSigningOut(true);
    await supabase.auth.signOut();
    setSigningOut(false);
    setConfirmSignOut(false);
    navigate("/login", { replace: true });
  }

  return (
    <>
      <header className="navbar">
        <div className="container navbar-inner">
          <Link to="/explore" className="brand">
            <img src="/places/suroyx.svg" alt="" className="brand-logo" />
            SuroyX
          </Link>

          <nav>
            <ul className="nav-links">
              <li>
                <NavLink
                  to="/explore"
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                >
                  Laag
                </NavLink>
              </li>
              {user && (
                <li>
                  <NavLink
                    to="/dashboard"
                    className={({ isActive }) =>
                      `nav-link ${isActive ? "active" : ""}`
                    }
                  >
                    Map
                  </NavLink>
                </li>
              )}
              {user && (
                <li>
                  <NavLink
                    to="/saved"
                    className={({ isActive }) =>
                      `nav-link ${isActive ? "active" : ""}`
                    }
                  >
                    Saved
                    {savedIds.length > 0 && (
                      <span className="badge">{savedIds.length}</span>
                    )}
                  </NavLink>
                </li>
              )}
              {user && (
                <li>
                  <NavLink
                    to="/profile"
                    className={({ isActive }) =>
                      `nav-link ${isActive ? "active" : ""}`
                    }
                  >
                    Profile
                  </NavLink>
                </li>
              )}

              {/* Admin link ONLY for admin accounts */}
              {admin && (
                <>
                  <li>
                    <NavLink
                      to="/admin"
                      className={({ isActive }) =>
                        `nav-link ${isActive ? "active" : ""}`
                      }
                    >
                      Dashboard
                    </NavLink>
                  </li>
                </>
              )}

              <li>
                {user ? (
                  <button
                    className="btn btn-ghost"
                    onClick={() => setConfirmSignOut(true)}
                    type="button"
                  >
                    Sign out
                  </button>
                ) : (
                  <Link to="/login" className="btn btn-primary">
                    Log in
                  </Link>
                )}
              </li>
            </ul>
          </nav>
        </div>
      </header>

      {confirmSignOut && (
        <div
          className="confirm-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="signout-title"
        >
          <div className="confirm-box">
            <div className="confirm-icon warn">⚠️</div>
            <h3 id="signout-title">Are you sure you want to sign out?</h3>
            <p>
              You will need to sign in again to access your saved places and
              profile.
            </p>
            <div className="confirm-actions">
              <button
                className="btn btn-ghost"
                onClick={() => setConfirmSignOut(false)}
                disabled={signingOut}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={signOutNow}
                disabled={signingOut}
              >
                {signingOut ? "Signing out…" : "Yes, sign out"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}