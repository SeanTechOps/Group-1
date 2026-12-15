import { useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import { CATEGORIES, REGIONS, type Category, type Region } from "../data/places";
import PlaceCard from "../components/PlaceCard";

type SortKey = "rating" | "reviews" | "name";

export default function Home() {
  const { PLACES, getPlaceRating } = useApp();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "All">("All");
  const [region, setRegion] = useState<Region | "All">("All");
  const [sort, setSort] = useState<SortKey>("rating");

  const filtered = useMemo(() => {
    let list = PLACES.filter((p) => {
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q);
      const matchesCat = category === "All" || p.category === category;
      const matchesRegion = region === "All" || p.region === region;
      return matchesQuery && matchesCat && matchesRegion;
    });

    if (sort === "rating") {
      list = [...list].sort(
        (a, b) => getPlaceRating(b).avg - getPlaceRating(a).avg
      );
    }
    if (sort === "reviews") {
      list = [...list].sort(
        (a, b) => getPlaceRating(b).count - getPlaceRating(a).count
      );
    }
    if (sort === "name") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [PLACES, query, category, region, sort, getPlaceRating]);

  return (
    <div className="container page">
      <div className="page-header">
        <h1>Laag Cebu with SuroyX</h1>
        <p>
          Suroy-suroy around the whole island — search spots, filter by category or region
          (North, Central, South, Southwest), check reviews, and save your favorites.
        </p>
      </div>

      <div className="search-bar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search Cebu spots, cities, or municipalities…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className="filter-select"
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
        >
          <option value="rating">Top rated</option>
          <option value="reviews">Most reviewed</option>
          <option value="name">A → Z</option>
        </select>
      </div>

      {/* Category chips */}
      <div className="chip-row" style={{ marginBottom: "0.65rem" }}>
        <button
          className={`chip ${category === "All" ? "active" : ""}`}
          onClick={() => setCategory("All")}
        >
          All Categories
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={`chip ${category === c ? "active" : ""}`}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Region chips */}
      <div className="chip-row" style={{ marginBottom: "1.25rem" }}>
        <button
          className={`chip ${region === "All" ? "active" : ""}`}
          onClick={() => setRegion("All")}
        >
          All Regions
        </button>
        {REGIONS.map((r) => (
          <button
            key={r}
            className={`chip ${region === r ? "active" : ""}`}
            onClick={() => setRegion(r)}
          >
            {r} Cebu
          </button>
        ))}
      </div>

      {filtered.length ? (
        <div className="grid">
          {filtered.map((p) => (
            <PlaceCard key={p.id} place={p} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="emoji">🗺️</div>
          <h3>Walay nakit-an (No places found)</h3>
          <p>Try a different search, category, or region.</p>
        </div>
      )}
    </div>
  );
}