import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import { supabase } from "./lib/supabaseClient";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import PlaceDetail from "./pages/PlaceDetail";
import Saved from "./pages/Saved";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";
import Design from "./pages/Design";

function Toast() {
  const { toast } = useApp();
  return <div className={`toast ${toast ? "show" : ""}`}>{toast}</div>;
}

const AUTH_PATHS = ["/login", "/register"];

function isAuthPath(pathname: string) {
  return AUTH_PATHS.includes(pathname);
}

function isAdminPath(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

function AuthGate() {
  const { user, loading } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  // Only force-redirect on SIGNED_OUT when the user is on a protected page.
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (
        (event === "SIGNED_OUT" || !session) &&
        !isAuthPath(location.pathname) &&
        !isAdminPath(location.pathname)
      ) {
        navigate("/login", { replace: true });
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate, location.pathname]);

  useEffect(() => {
    if (loading) return;

    // Block unauthenticated users from protected pages.
    // Do NOT redirect signed-in users away from /login or /register —
    // Login/Register own that navigation so their success modal can show first.
    if (
      !user &&
      !isAuthPath(location.pathname) &&
      !isAdminPath(location.pathname)
    ) {
      navigate("/login", { replace: true });
    }
  }, [user, loading, location.pathname, navigate]);

  return null;
}

function UserShell() {
  const location = useLocation();
  const { user } = useApp();
  const isAuthPage = isAuthPath(location.pathname);
  const showNavbar = user || !isAuthPage;

  return (
    <div className="app-shell">
      {showNavbar && <Navbar />}
      <main className="page">
        <Routes>
          <Route path="/" element={<Navigate to="/explore" replace />} />
          <Route path="/explore" element={<Home />} />
          <Route path="/place/:id" element={<PlaceDetail />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/design" element={<Design />} />
        </Routes>
      </main>
      <footer className="footer">
        <div className="container">
          <strong>SuroyX</strong> — Suroy-suroy Cebu. Discover spots, check the map, share reviews, and save your laag list.
          <div className="footer-meta">© 2026 SuroyX · Cebu Laag Guide</div>
        </div>
      </footer>
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AuthGate />
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<UserShell />} />
        </Routes>
      </AppProvider>
    </BrowserRouter>
  );
}