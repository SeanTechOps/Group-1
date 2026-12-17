import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { supabase, fileToCompressedDataUrl } from "../lib/supabaseClient";
import { isAdminUser } from "./AdminLogin";
import {
  CATEGORIES,
  REGIONS,
  type Category,
  type Region,
  type Place,
} from "../data/places";

interface AdminUser {
  id: string;
  email?: string;
  full_name?: string;
  created_at?: string;
  is_admin?: boolean;
}

type TabKey = "overview" | "places" | "reviews" | "users";

const emptyPlaceForm = {
  name: "",
  location: "",
  region: "Central" as Region,
  category: "Beach" as Category,
  description: "",
  image: "",
  emoji: "🏞️",
};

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
    addPlace,
    updatePlace,
    deletePlace,
  } = useApp();
  const navigate = useNavigate();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [savedCounts, setSavedCounts] = useState<Record<string, number>>({});
  const [fetching, setFetching] = useState(true);
  const [tab, setTab] = useState<TabKey>("overview");

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signedOut, setSignedOut] = useState(false);

  const [reviewToDelete, setReviewToDelete] = useState<{
    id: string;
    author: string;
  } | null>(null);

  const [placeModalOpen, setPlaceModalOpen] = useState(false);
  const [editingPlace, setEditingPlace] = useState<Place | null>(null);
  const [placeForm, setPlaceForm] = useState(emptyPlaceForm);
  const [savingPlace, setSavingPlace] = useState(false);
  const [processingImage, setProcessingImage] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const [placeToDelete, setPlaceToDelete] = useState<Place | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const didInitialLoad = useRef(false);

  const isAdmin = isAdminUser(user);

  const fetchAdminData = useCallback(
    async (showLoader = false) => {
      if (showLoader) setFetching(true);

      const { data: savedData, error: savedErr } = await supabase
        .from("saved_places")
        .select("place_id");
      if (savedErr) console.error("fetch saved_places:", savedErr.message);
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
      if (usersErr) console.error("fetch profiles:", usersErr.message);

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
    },
    [user, reviews, isAdmin]
  );

  useEffect(() => {
    if (!loading && !user) {
      navigate("/admin/login", { replace: true });
      return;
    }
    if (!loading && user && !isAdmin) {
      navigate("/admin/login", { replace: true });
      return;
    }
    if (isAdmin && !didInitialLoad.current) {
      didInitialLoad.current = true;
      fetchAdminData(true);
    }
  }, [loading, user, isAdmin, navigate, fetchAdminData]);

  async function confirmDeleteReview() {
    if (!reviewToDelete) return;
    setDeletingId(reviewToDelete.id);
    const { error } = await supabase
      .from("reviews")
      .delete()
      .eq("id", reviewToDelete.id);
    setDeletingId(null);
    setReviewToDelete(null);
    if (error) return showToast(`Delete failed: ${error.message}`);
    showToast("Review deleted ✓");
    await refresh();
    await fetchAdminData(false);
  }

  async function confirmSignOutAction() {
    setSigningOut(true);
    await supabase.auth.signOut();
    setSigningOut(false);
    setConfirmSignOut(false);
    setSignedOut(true);
    setTimeout(() => {
      navigate("/admin/login", { replace: true });
    }, 1100);
  }

  function openAddPlace() {
    setEditingPlace(null);
    setPlaceForm(emptyPlaceForm);
    setDragOver(false);
    setPlaceModalOpen(true);
  }

  function openEditPlace(p: Place) {
    setEditingPlace(p);
    setPlaceForm({
      name: p.name,
      location: p.location,
      region: p.region,
      category: p.category,
      description: p.description,
      image: p.image,
      emoji: p.emoji || "🏞️",
    });
    setDragOver(false);
    setPlaceModalOpen(true);
  }

  async function handleImageFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please select an image file");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      showToast("Image must be under 8MB");
      return;
    }

    setProcessingImage(true);
    try {
      const dataUrl = await fileToCompressedDataUrl(file);
      setPlaceForm((prev) => ({ ...prev, image: dataUrl }));
      showToast("Image ready ✓");
    } catch {
      showToast("Could not read image file");
    } finally {
      setProcessingImage(false);
    }
  }

  function onFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    handleImageFile(file);
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    handleImageFile(file);
  }

  function onDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    if (!dragOver) setDragOver(true);
  }

  function onDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(false);
  }

  function clearPlaceImage() {
    setPlaceForm((prev) => ({ ...prev, image: "" }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSavePlace(e: FormEvent) {
    e.preventDefault();
    if (processingImage) return;
    setSavingPlace(true);

    const payload = {
      ...placeForm,
      name: placeForm.name.trim(),
      location: placeForm.location.trim(),
      description: placeForm.description.trim(),
      image: placeForm.image,
      emoji: placeForm.emoji.trim() || "🏞️",
    };

    if (!payload.name || !payload.location || !payload.description) {
      setSavingPlace(false);
      return showToast("Name, location, and description are required");
    }

    if (editingPlace) {
      await updatePlace(editingPlace.id, payload);
      showToast(`Updated ${payload.name} ✓`);
    } else {
      await addPlace(payload);
      showToast(`Added ${payload.name} ✓`);
    }

    setSavingPlace(false);
    setPlaceModalOpen(false);
    setEditingPlace(null);
  }

  async function confirmDeletePlace() {
    if (!placeToDelete) return;
    const name = placeToDelete.name;
    await deletePlace(placeToDelete.id);
    setPlaceToDelete(null);
    showToast(`Removed ${name} ✓`);
    await fetchAdminData(false);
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
              onClick={() => fetchAdminData(false)}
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

        <div className="admin-tabs">
          <button
            className={`admin-tab ${tab === "overview" ? "active" : ""}`}
            onClick={() => setTab("overview")}
          >
            Overview
          </button>
          <button
            className={`admin-tab ${tab === "places" ? "active" : ""}`}
            onClick={() => setTab("places")}
          >
            Places ({PLACES.length})
          </button>
          <button
            className={`admin-tab ${tab === "reviews" ? "active" : ""}`}
            onClick={() => setTab("reviews")}
          >
            Reviews ({totalReviews})
          </button>
          <button
            className={`admin-tab ${tab === "users" ? "active" : ""}`}
            onClick={() => setTab("users")}
          >
            Users ({users.length})
          </button>
        </div>

        {tab === "overview" && (
          <>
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
          </>
        )}

        {tab === "places" && (
          <div className="panel">
            <div className="admin-panel-head">
              <h2 style={{ margin: 0 }}>Manage Places</h2>
              <button className="btn btn-primary" onClick={openAddPlace}>
                + Add New Place
              </button>
            </div>

            <div className="admin-table-wrap" style={{ marginTop: "1rem" }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Place</th>
                    <th>Location</th>
                    <th>Category</th>
                    <th>Region</th>
                    <th>Avg Rating</th>
                    <th>Reviews</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {PLACES.map((p) => {
                    const { avg, count } = getPlaceRating(p);
                    return (
                      <tr key={p.id}>
                        <td>
                          {p.emoji} {p.name}
                        </td>
                        <td>{p.location}</td>
                        <td>{p.category}</td>
                        <td>{p.region}</td>
                        <td>{avg.toFixed(1)} ★</td>
                        <td>{count}</td>
                        <td>
                          <div className="admin-row-actions">
                            <button
                              className="btn btn-ghost admin-sm-btn"
                              onClick={() => openEditPlace(p)}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-danger admin-sm-btn"
                              onClick={() => setPlaceToDelete(p)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "reviews" && (
          <div className="panel">
            <div className="admin-panel-head">
              <h2 style={{ margin: 0 }}>All Reviews ({totalReviews})</h2>
            </div>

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
                        <div className="admin-row-actions">
                          <button
                            className="btn btn-danger admin-sm-btn"
                            onClick={() =>
                              setReviewToDelete({ id: r.id, author: r.author })
                            }
                            disabled={deletingId === r.id}
                          >
                            {deletingId === r.id ? "Deleting…" : "Delete"}
                          </button>
                        </div>
                      </div>
                      <p className="review-text">{r.text}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === "users" && (
          <div className="panel">
            <div className="admin-panel-head">
              <h2 style={{ margin: 0 }}>Users</h2>
            </div>

            {users.length === 0 ? (
              <p style={{ color: "var(--gray-500)" }}>No users found.</p>
            ) : (
              <div className="admin-table-wrap" style={{ marginTop: "1rem" }}>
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
                          <span
                            className={`tag ${u.is_admin ? "tag-admin" : ""}`}
                          >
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
        )}
      </main>

      <footer className="footer">
        <div className="container">
          <strong>SuroyX Admin</strong> · Cebu Laag Guide
          <div className="footer-meta">© 2026 SuroyX Admin Panel</div>
        </div>
      </footer>

      {/* Delete Review Modal */}
      {reviewToDelete && (
        <div className="confirm-overlay" role="dialog" aria-modal="true">
          <div className="confirm-box">
            <div className="confirm-icon warn">🗑️</div>
            <h3>Delete this review?</h3>
            <p>
              Delete review by <strong>{reviewToDelete.author}</strong>? This
              action cannot be undone.
            </p>
            <div className="confirm-actions">
              <button
                className="btn btn-ghost"
                onClick={() => setReviewToDelete(null)}
                disabled={deletingId === reviewToDelete.id}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={confirmDeleteReview}
                disabled={deletingId === reviewToDelete.id}
              >
                {deletingId === reviewToDelete.id ? "Deleting…" : "Yes, delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Place Modal */}
      {placeModalOpen && (
        <div className="confirm-overlay" role="dialog" aria-modal="true">
          <div
            className="confirm-box"
            style={{ maxWidth: 520, textAlign: "left" }}
          >
            <h3 style={{ textAlign: "center", marginBottom: "1rem" }}>
              {editingPlace ? "✏️ Edit Place" : "➕ Add New Place"}
            </h3>

            <form onSubmit={handleSavePlace} className="admin-form">
              <label className="field">
                <span>Place Name</span>
                <input
                  required
                  placeholder="e.g. Kawasan Falls"
                  value={placeForm.name}
                  onChange={(e) =>
                    setPlaceForm({ ...placeForm, name: e.target.value })
                  }
                />
              </label>

              <div className="admin-form-row">
                <label className="field">
                  <span>Location / City</span>
                  <input
                    required
                    placeholder="e.g. Badian"
                    value={placeForm.location}
                    onChange={(e) =>
                      setPlaceForm({ ...placeForm, location: e.target.value })
                    }
                  />
                </label>

                <label className="field">
                  <span>Emoji</span>
                  <input
                    maxLength={4}
                    placeholder="🏞️"
                    value={placeForm.emoji}
                    onChange={(e) =>
                      setPlaceForm({ ...placeForm, emoji: e.target.value })
                    }
                  />
                </label>
              </div>

              <div className="admin-form-row">
                <label className="field">
                  <span>Category</span>
                  <select
                    value={placeForm.category}
                    onChange={(e) =>
                      setPlaceForm({
                        ...placeForm,
                        category: e.target.value as Category,
                      })
                    }
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>Region</span>
                  <select
                    value={placeForm.region}
                    onChange={(e) =>
                      setPlaceForm({
                        ...placeForm,
                        region: e.target.value as Region,
                      })
                    }
                  >
                    {REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {r} Cebu
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="field">
                <span>Place Photo</span>
                <div
                  className={`admin-dropzone ${dragOver ? "drag-over" : ""} ${
                    placeForm.image ? "has-image" : ""
                  }`}
                  onClick={() => fileInputRef.current?.click()}
                  onDrop={onDrop}
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                >
                  {placeForm.image ? (
                    <>
                      <img
                        src={placeForm.image}
                        alt="Place preview"
                        className="admin-dropzone-img"
                      />
                      <div className="admin-dropzone-overlay">
                        {processingImage ? (
                          "Processing…"
                        ) : (
                          <svg
                            width="22"
                            height="22"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                            <circle cx="12" cy="13" r="4" />
                          </svg>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="admin-dropzone-empty">
                      <div className="admin-dropzone-camera">📷</div>
                      <strong>
                        {processingImage
                          ? "Processing image…"
                          : "Click or drop photo here"}
                      </strong>
                      <span>JPG, PNG, or WebP</span>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="admin-dropzone-input"
                    onChange={onFileChange}
                  />
                </div>
                {placeForm.image && (
                  <button
                    type="button"
                    className="admin-dropzone-remove"
                    onClick={clearPlaceImage}
                    disabled={processingImage}
                  >
                    Remove photo
                  </button>
                )}
              </div>

              <label className="field">
                <span>Description</span>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe what makes this spot worth visiting…"
                  value={placeForm.description}
                  onChange={(e) =>
                    setPlaceForm({ ...placeForm, description: e.target.value })
                  }
                />
              </label>

              <div className="confirm-actions" style={{ marginTop: "1rem" }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => setPlaceModalOpen(false)}
                  disabled={savingPlace || processingImage}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={savingPlace || processingImage}
                >
                  {savingPlace
                    ? "Saving…"
                    : editingPlace
                    ? "Save Changes"
                    : "Add Place"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Place Modal */}
      {placeToDelete && (
        <div className="confirm-overlay" role="dialog" aria-modal="true">
          <div className="confirm-box">
            <div className="confirm-icon warn">🗑️</div>
            <h3>Delete this place?</h3>
            <p>
              Delete <strong>{placeToDelete.name}</strong>? Reviews tied to it
              will remain in the database but will no longer match any place.
            </p>
            <div className="confirm-actions">
              <button
                className="btn btn-ghost"
                onClick={() => setPlaceToDelete(null)}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={confirmDeletePlace}
              >
                Yes, delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sign Out Modal */}
      {confirmSignOut && (
        <div className="confirm-overlay" role="dialog" aria-modal="true">
          <div className="confirm-box">
            <div className="confirm-icon warn">⚠️</div>
            <h3>Are you sure you want to sign out?</h3>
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

      {/* Signed Out Modal */}
      {signedOut && (
        <div className="confirm-overlay" role="alertdialog" aria-modal="true">
          <div className="confirm-box">
            <div className="confirm-icon success">✓</div>
            <h3>You have been signed out</h3>
            <p>See you again soon on SuroyX!</p>
          </div>
        </div>
      )}
    </div>
  );
}