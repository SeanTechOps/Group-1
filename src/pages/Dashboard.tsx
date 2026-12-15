import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { places } from "../data/places";
import { supabase } from "../lib/supabaseClient";

const pins = [
  { key: "danao", label: "📌 Danao City (North)" },
  { key: "cebu_city", label: "📌 Cebu City (Central)" },
  { key: "lapu_lapu", label: "📌 Lapu-Lapu City (Mactan)" },
  { key: "carcar", label: "📌 Carcar City (South)" },
  { key: "moalboal", label: "📌 Moalboal (Southwest)" },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const [name, setName] = useState<string | null>(null);
  const [active, setActive] = useState("danao");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (user) {
        setName(user.user_metadata?.full_name ?? user.email ?? "Explorer");
      } else {
        navigate("/login", { replace: true });
      }
    });
  }, [navigate]);

  function select(key: string) {
    setActive(key);
    if ("vibrate" in navigator) navigator.vibrate(40);
  }

  if (name === null) return null;
  const info = places[active];

  return (
    <div className="dashboard-container">
      <div className="cebu-map-board">
        <h3 style={{ position: "relative", zIndex: 2, color: "#0c4a6e" }}>
          📍 Tap the location on the map:
        </h3>
        <p
          style={{
            position: "relative",
            zIndex: 2,
            fontSize: "0.85rem",
            color: "#0369a1",
            marginBottom: 15,
          }}
        >
          Select a municipality or city in Cebu to see the tourist spots.
        </p>
        <div className="map-island-shape" />
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            marginTop: 20,
          }}
        >
          {pins.map((p) => (
            <button
              key={p.key}
              className={`map-pin${active === p.key ? " active" : ""}`}
              onClick={() => select(p.key)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="spots-panel">
        <h2 style={{ color: "#0369a1" }}>{info.city}</h2>
        <p style={{ color: "#64748b", fontSize: "0.9rem", marginBottom: 10 }}>
          {info.tagline}
        </p>
        <hr style={{ border: 0, borderTop: "1px solid #e2e8f0" }} />
        {info.spots.map((spot) => (
          <div className="spot-card" key={spot.name}>
            <div>
              <h4 style={{ color: "#0f172a", marginBottom: 4 }}>
                🏞️ {spot.name}
              </h4>
              <p style={{ fontSize: "0.85rem", color: "#475569" }}>
                {spot.desc}
              </p>
            </div>
            <a
              href={spot.map_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-navigate"
            >
              🧭 Open Map Guide
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}