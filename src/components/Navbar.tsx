import { Link, NavLink } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabaseClient";

interface NavbarProps {
  name?: string;
  onLogout?: () => void;
}

export default function Navbar({ name, onLogout }: NavbarProps = {}) {
  const { savedIds, user } = useApp();
  const link = ({ isActive }: { isActive: boolean }) =>
    `nav-link ${isActive ? "active" : ""}`;

  async function handleLogout() {
    if (onLogout) onLogout();
    else await supabase.auth.signOut();
  }

  const isLoggedIn = Boolean(user || name);
  const isAdmin =
    Boolean((user?.user_metadata as any)?.is_admin) ||
    user?.email === "seanyves138@gmail.com";

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <NavLink to={isLoggedIn ? "/explore" : "/login"} className="brand">
          <img src="/places/suroyx.svg" alt="SuroyX" className="brand-logo" />
          SuroyX
        </NavLink>

        <nav style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          {isLoggedIn && (
            <ul className="nav-links">
              <li>
                <NavLink to="/explore" className={link}>
                  Laag
                </NavLink>
              </li>
              <li>
                <NavLink to="/dashboard" className={link}>
                  Map
                </NavLink>
              </li>
              <li>
                <NavLink to="/saved" className={link}>
                  Saved{" "}
                  {savedIds.length > 0 && (
                    <span className="badge">{savedIds.length}</span>
                  )}
                </NavLink>
              </li>
              <li>
                <NavLink to="/profile" className={link}>
                  Profile
                </NavLink>
              </li>
              {isAdmin && (
                <li>
                  <NavLink to="/admin" className={link}>
                    Admin
                  </NavLink>
                </li>
              )}
            </ul>
          )}

          {isLoggedIn ? (
            <button className="btn btn-ghost" onClick={handleLogout}>
              {name ? `${name} · Sign out` : "Sign out"}
            </button>
          ) : (
            <Link to="/login" className="btn btn-primary">
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}