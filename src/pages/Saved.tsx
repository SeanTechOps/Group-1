import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import PlaceCard from "../components/PlaceCard";

export default function Saved() {
  const { savedIds, PLACES } = useApp();
  const saved = PLACES.filter((p) => savedIds.includes(p.id));

  return (
    <div className="container page">
      <div className="page-header">
        <h1>Saved Cebu Spots</h1>
        <p>
          Your personal SuroyX laag list — {saved.length} place{saved.length === 1 ? "" : "s"} saved for your next trip.
        </p>
      </div>
      {saved.length ? (
        <div className="grid">
          {saved.map((p) => (
            <PlaceCard key={p.id} place={p} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="emoji">💙</div>
          <h3>Nothing saved yet</h3>
          <p>
            Tap the heart on any Cebu spot to add it here. <Link to="/explore">Suroy places →</Link>
          </p>
        </div>
      )}
    </div>
  );
}