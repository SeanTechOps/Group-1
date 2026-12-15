import { useState, type FormEvent } from "react";
import { useParams, Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import Stars from "../components/Stars";

export default function PlaceDetail() {
  const { id } = useParams<{ id: string }>();
  const {
    PLACES,
    user,
    savedIds,
    toggleSave,
    getReviewsFor,
    addReview,
    toggleHeart,
    getHeartsForReview,
    getPlaceRating,
  } = useApp();

  const place = PLACES.find((p) => p.id === id);
  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");

  if (!place) {
    return (
      <div className="container page">
        <div className="empty-state">
          <div className="emoji">🤔</div>
          <h3>Place not found</h3>
          <p>
            <Link to="/explore">Go back to Laag</Link>
          </p>
        </div>
      </div>
    );
  }

  const saved = savedIds.includes(place.id);
  const { avg, count } = getPlaceRating(place);
  const reviews = getReviewsFor(place.id);

  const myName =
    (user?.user_metadata?.full_name as string | undefined)?.trim() ||
    user?.email?.split("@")[0] ||
    "Explorer";

  const myAvatar =
    (user?.user_metadata?.avatar_url as string | undefined) || "";

  const fallbackMyAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    myName
  )}&background=2563eb&color=fff&bold=true`;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    await addReview(place.id, { author, rating, text });
    setAuthor("");
    setText("");
    setRating(5);
  };

  return (
    <div className="container page">
      <div className="detail-hero">
        <img
          src={place.image}
          alt={place.name}
          className="detail-hero-img"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <div className="detail-hero-content">
          <div style={{ fontSize: "2.4rem", marginBottom: "0.4rem" }}>{place.emoji}</div>
          <h1>{place.name}</h1>
          <p>
            📍 {place.location} · {place.region} Cebu · {place.category}
          </p>
          <div
            style={{
              marginTop: "0.75rem",
              display: "flex",
              alignItems: "center",
              gap: "0.6rem",
            }}
          >
            <Stars value={avg} size="1rem" />
            <strong>{avg.toFixed(1)}</strong>
            <span style={{ opacity: 0.85 }}>({count} reviews)</span>
          </div>
          <div style={{ marginTop: "1rem" }}>
            <button
              className="btn btn-ghost"
              onClick={() => toggleSave(place.id, place.name)}
              style={{ background: "rgba(255,255,255,0.95)" }}
            >
              {saved ? "♥ Saved" : "♡ Save place"}
            </button>
          </div>
        </div>
      </div>

      <div className="detail-grid">
        <div className="panel">
          <h2>About</h2>
          <p style={{ margin: 0, color: "var(--gray-600)", lineHeight: 1.7 }}>
            {place.description}
          </p>
        </div>

        <div className="panel">
          <h2>Write a review</h2>
          <form className="review-form" onSubmit={submit}>
            {user ? (
              <div className="reviewing-as">
                <img
                  src={myAvatar.trim() || fallbackMyAvatar}
                  alt={myName}
                  className="review-avatar-sm"
                  onError={(e) => {
                    e.currentTarget.src = fallbackMyAvatar;
                  }}
                />
                <span>
                  Reviewing as <strong>{myName}</strong>
                </span>
              </div>
            ) : (
              <input
                placeholder="Your name (optional)"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
              />
            )}

            <div className="star-picker">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  className={n <= rating ? "active" : ""}
                  onClick={() => setRating(n)}
                  aria-label={`${n} stars`}
                >
                  ★
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              placeholder="Share your experience…"
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
            />

            <button className="btn btn-primary" type="submit">
              Post review
            </button>
          </form>
        </div>
      </div>

      <div className="panel" style={{ marginTop: "1.5rem" }}>
        <h2>Reviews ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <p style={{ margin: 0, color: "var(--gray-600)" }}>
            No reviews yet. Be the first to share your thoughts!
          </p>
        ) : (
          <div className="review-list">
            {reviews.map((r) => {
              const isMe = Boolean(
                user &&
                  (r.user_id === user.id ||
                    r.author === myName ||
                    r.author === user.email?.split("@")[0])
              );

              const shownAuthor = isMe ? myName : r.author;

              // Use own current avatar if it's my review, otherwise use the avatar saved with their review
              const savedReviewAvatar =
                (r.avatar_url && r.avatar_url.trim()) || "";

              const avatarSrc = isMe
                ? myAvatar.trim() || fallbackMyAvatar
                : savedReviewAvatar ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    r.author || "Guest"
                  )}&background=64748b&color=fff&bold=true`;

              const hearts = getHeartsForReview(r.id);
              const heartCount = hearts.length;
              const likedByMe = Boolean(
                user && hearts.some((h) => h.user_id === user.id)
              );

              return (
                <div key={r.id} className="review-item">
                  <div className="review-item-head">
                    <div className="review-author-wrap">
                      <img
                        src={avatarSrc}
                        alt={shownAuthor}
                        className="review-avatar-sm"
                        onError={(e) => {
                          e.currentTarget.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            shownAuthor || "Guest"
                          )}&background=2563eb&color=fff&bold=true`;
                        }}
                      />
                      <span className="review-author">{shownAuthor}</span>
                    </div>

                    <span className="review-date">
                      {new Date(r.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <Stars value={r.rating} />
                  <p className="review-text">{r.text}</p>

                  <div className="review-actions">
                    <button
                      type="button"
                      className={`heart-btn ${likedByMe ? "active" : ""}`}
                      onClick={() => toggleHeart(r.id)}
                      aria-label={likedByMe ? "Remove heart" : "Heart review"}
                      title={likedByMe ? "Remove heart" : "Heart review"}
                    >
                      {likedByMe ? "♥" : "♡"}
                      <span>{heartCount}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}