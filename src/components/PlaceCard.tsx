import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import type { Place } from "../data/places";
import Stars from "./Stars";

interface PlaceCardProps {
  place: Place;
}

export default function PlaceCard({ place }: PlaceCardProps) {
  const { savedIds, toggleSave, getPlaceRating } = useApp();
  const saved = savedIds.includes(place.id);
  const { avg, count } = getPlaceRating(place);

  return (
    <article className="card">
      <div className="card-media">
        <img
          src={place.image}
          alt={place.name}
          className="card-media-img"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <span className="card-media-emoji">{place.emoji}</span>
        <button
          className={`btn-icon save-btn ${saved ? "saved" : ""}`}
          onClick={() => toggleSave(place.id, place.name)}
          aria-label={saved ? "Remove from saved" : "Save place"}
          title={saved ? "Remove from saved" : "Save place"}
        >
          {saved ? "♥" : "♡"}
        </button>
      </div>
      <div className="card-body">
        <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
          <span className="tag">{place.category}</span>
          <span className="tag">{place.region}</span>
        </div>
        <Link to={`/place/${place.id}`} className="card-title">
          {place.name}
        </Link>
        <p className="card-subtitle">📍 {place.location}</p>
        <div className="card-meta">
          <Stars value={avg} />
          <span className="rating-score">{avg.toFixed(1)}</span>
          <span>({count})</span>
        </div>
        <div className="card-footer">
          <Link
            to={`/place/${place.id}`}
            className="btn btn-primary"
            style={{ fontSize: "0.82rem", padding: "0.4rem 0.8rem" }}
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}