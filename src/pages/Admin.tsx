import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabaseClient";
import { isAdminUser } from "./AdminLogin";

interface AdminUser {
  id: string;
  email?: string;
  full_name?: string;
  created_at?: string;
  is_admin?: boolean;
}

export default function Admin() {
  const {
    user,
    reviews,
    reviewHearts,
    loading,
    showToast,
    refresh,
    getPlaceRating,
    PLACES,
  } = useApp();
  const navigate = useNavigate();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [savedCounts, setSavedCounts] = useState<Record<string, number>>({});
  const [fetching, setFetching] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const isAdmin = isAdminUser(user);

  const fetchAdminData = useCallback(async () => {
    setFetching(true);

    const { data: savedData, error: savedErr } = await supabase
      .from("saved_places")
      .select("place_id");

    if (savedErr) {
      console.error("fetch saved_places:", savedErr.message);
    }

    if (savedData) {
      const counts: Record<string, number> = {};
      for (const row of savedData as { place_id: string }[]) {
        counts[row.place_id] = (counts[row.place_id] || 0) + 1;
      }
      setSavedCounts(counts);
    }

    const { data: userRows, error: usersErr } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (usersErr) {
      console.error("fetch profiles:", usersErr.message);
    }

    if (userRows && userRows.length > 0) {
      setUsers(userRows as AdminUser[]);
    } else {
      const map = new Map<string, AdminUser>();
      if (user) {
        map.set(user.id, {
          id: user.id,
          email: user.email,
          full_name: (user.user_metadata?.full_name as string) || user.email,
          created_at: user.created_at,
          is_admin: isAdmin,
        });
      }
      for (const r of reviews) {
        if (r.user_id && !map.has(r.user_id)) {
          map.set(r.user_id, {
            id: r.user_id,
            full_name: r.author,
            email: "",
            is_admin: false,
          });
        }
      }
      setUsers(Array.from(map.values()));
    }

    setFetching(false);
  }, [user, reviews, isAdmin]);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/admin/login", { replace: true });
      return;
    }
    if (!loading && user && !isAdmin) {
      navigate("/admin/login", { replace: true });
      return;
    }
    if (isAdmin) fetchAdminData();
  }, [loading, user, isAdmin, navigate, fetchAdminData]);

  async function handleDeleteReview(reviewId: string, author: string) {
    if (!confirm(`Delete review by ${author}?`)) return;

    setDeletingId(reviewId);
    const { error } = await supabase
      .from("reviews")
      .delete()
      .eq("id", reviewId);
    setDeletingId(null);

    if (error) {
      showToast(`Delete failed: ${error.message}`);
      return;
    }

    showToast("Review deleted ✓");
    await refresh();
    await fetchAdminData();
  }

  async function confirmSignOutAction() {
    setSigningOut(true);
    await supabase.auth.signOut();
    setSigningOut(false);
    setConfirmSignOut(false);
    navigate("/admin/login", { replace: true });
  }

  if (loading || fetching) {
    return (
      <div className="admin-standalone">
        <div className="empty-state" style={{ marginTop: "4rem" }}>
          <h3>Loading admin dashboard…</h3>
        </div>
      </div>
    );
  }

  if (!isAdmin) return null;

  const totalReviews = reviews.length;
  const totalHearts = reviewHearts.length;

  return (
    <div className="admin-standalone">
      <header className="admin-navbar">
        <div className="container admin-navbar-inner">
          <div className="admin-brand">
            <img src="/places/suroyx.svg" alt="SuroyX" className="brand-logo" />
            SuroyX <span className="admin-badge">Admin Dashboard</span>
          </div>

          <div className="admin-nav-actions">
            <button
              className="btn btn-ghost"
              onClick={fetchAdminData}
              title="Reload admin data"
            >
              ↻ Refresh
            </button>
            <button
              className="btn btn-primary"
              onClick={() => setConfirmSignOut(true)}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="container admin-page">
        <div className="page-header">
          <h1>Dashboard Overview</h1>
          <p>Monitor SuroyX users, reviews, hearts, and Cebu place performance.</p>
        </div>

        <div className="admin-stats">
          <div className="stat-card">
            <span className="stat-label">Total Places</span>
            <strong className="stat-value">{PLACES.length}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Total Reviews</span>
            <strong className="stat-value">{totalReviews}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Total Hearts</span>
            <strong className="stat-value">{totalHearts}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Registered Users</span>
            <strong className="stat-value">{users.length}</strong>
          </div>
        </div>

        <div className="panel" style={{ marginTop: "1.5rem" }}>
          <h2>Users</h2>
          {users.length === 0 ? (
            <p style={{ color: "var(--gray-500)" }}>No users found.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>{u.full_name || "Explorer"}</td>
                      <td>{u.email || "—"}</td>
                      <td>
                        <span className={`tag ${u.is_admin ? "tag-admin" : ""}`}>
                          {u.is_admin ? "Admin" : "User"}
                        </span>
                      </td>
                      <td>
                        {u.created_at
                          ? new Date(u.created_at).toLocaleDateString()
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="panel" style={{ marginTop: "1.5rem" }}>
          <h2>All Reviews ({totalReviews})</h2>
          {totalReviews === 0 ? (
            <p style={{ color: "var(--gray-500)" }}>No reviews yet.</p>
          ) : (
            <div className="review-list">
              {reviews.map((r) => {
                const place = PLACES.find((p) => p.id === r.place_id);
                return (
                  <div key={r.id} className="review-item">
                    <div className="review-item-head">
                      <div>
                        <strong className="review-author">{r.author}</strong>
                        <span
                          style={{
                            color: "var(--gray-400)",
                            fontSize: "0.78rem",
                          }}
                        >
                          {" "}
                          · on {place?.name || r.place_id}
                        </span>
                      </div>
                      <button
                        className="btn btn-ghost"
                        style={{
                          padding: "0.3rem 0.65rem",
                          fontSize: "0.78rem",
                        }}
                        onClick={() => handleDeleteReview(r.id, r.author)}
                        disabled={deletingId === r.id}
                      >
                        {deletingId === r.id ? "Deleting…" : "Delete"}
                      </button>
                    </div>
                    <p className="review-text">{r.text}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="panel" style={{ marginTop: "1.5rem" }}>
          <h2>Places Overview</h2>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Place</th>
                  <th>Category</th>
                  <th>Region</th>
                  <th>Avg Rating</th>
                  <th>Reviews</th>
                  <th>Saved</th>
                </tr>
              </thead>
              <tbody>
                {PLACES.map((p) => {
                  const { avg, count } = getPlaceRating(p);
                  return (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>{p.category}</td>
                      <td>{p.region}</td>
                      <td>{avg.toFixed(1)} ★</td>
                      <td>{count}</td>
                      <td>{savedCounts[p.id] || 0}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <strong>SuroyX Admin</strong> · Cebu Laag Guide
          <div className="footer-meta">© 2026 SuroyX Admin Panel</div>
        </div>
      </footer>

      {confirmSignOut && (
        <div
          className="confirm-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-signout-title"
        >
          <div className="confirm-box">
            <div className="confirm-icon warn">⚠️</div>
            <h3 id="admin-signout-title">Are you sure you want to sign out?</h3>
            <p>You will be returned to the Admin Login page.</p>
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
                onClick={confirmSignOutAction}
                disabled={signingOut}
              >
                {signingOut ? "Signing out…" : "Yes, sign out"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}