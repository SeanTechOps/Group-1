import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { supabase } from "../lib/supabaseClient";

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

  const isAdmin =
    Boolean((user?.user_metadata as any)?.is_admin) ||
    user?.email === "seanyves138@gmail.com";

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login", { replace: true });
      return;
    }
    if (!loading && user && !isAdmin) {
      navigate("/explore", { replace: true });
      return;
    }
    if (isAdmin) fetchAdminData();
  }, [loading, user, isAdmin, navigate]);

  async function fetchAdminData() {
    setFetching(true);

    const { data: savedData } = await supabase
      .from("saved_places")
      .select("place_id");

    if (savedData) {
      const counts: Record<string, number> = {};
      for (const row of savedData) {
        counts[row.place_id] = (counts[row.place_id] || 0) + 1;
      }
      setSavedCounts(counts);
    }

    const { data: userRows } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (userRows) {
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
          });
        }
      }
      setUsers(Array.from(map.values()));
    }

    setFetching(false);
  }

  async function handleDeleteReview(reviewId: string, author: string) {
    if (!confirm(`Delete review by ${author}?`)) return;

    const { error } = await supabase
      .from("reviews")
      .delete()
      .eq("id", reviewId);

    if (error) {
      showToast(`Delete failed: ${error.message}`);
      return;
    }

    showToast("Review deleted ✓");
    await refresh();
  }

  if (loading || fetching) {
    return (
      <div className="container page">
        <div className="empty-state">
          <h3>Loading admin panel…</h3>
        </div>
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className="container page">
      <div className="page-header">
        <h1>Admin Panel</h1>
        <p>Manage SuroyX content, reviews, and view platform statistics.</p>
      </div>

      <div className="admin-stats">
        <div className="stat-card">
          <span className="stat-label">Total Places</span>
          <strong className="stat-value">{PLACES.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Reviews</span>
          <strong className="stat-value">{reviews.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Total Hearts</span>
          <strong className="stat-value">{reviewHearts.length}</strong>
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
        <h2>All Reviews ({reviews.length})</h2>
        {reviews.length === 0 ? (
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
                      <span style={{ color: "var(--gray-400)", fontSize: "0.78rem" }}>
                        {" "}· on {place?.name || r.place_id}
                      </span>
                    </div>
                    <button
                      className="btn btn-ghost"
                      style={{ padding: "0.3rem 0.65rem", fontSize: "0.78rem" }}
                      onClick={() => handleDeleteReview(r.id, r.author)}
                    >
                      Delete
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
                    <td>
                      <Link to={`/place/${p.id}`}>{p.name}</Link>
                    </td>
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
    </div>
  );
}