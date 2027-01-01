
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import places from "../data/places";
import "./SafeYatra.css";

function getSupportPreview(place) {
  const safety = place.womenSafety || {};

  return [
    {
      label: "Women's toilets",
      value: safety.pinkToilets?.available
        ? `${safety.pinkToilets.count} listed`
        : "Not listed",
    },
    {
      label: "Police support",
      value: safety.policeSupport?.available
        ? safety.policeSupport.distance || "Listed"
        : "Not listed",
    },
    {
      label: "Medical support",
      value: safety.medicalSupport?.available
        ? safety.medicalSupport.distance || "Listed"
        : "Not listed",
    },
  ];
}

export default function SafeYatra() {
  const [search, setSearch] = useState("");

  const filteredPlaces = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return places;

    return places.filter((place) =>
      `${place.name} ${place.city || ""}`.toLowerCase().includes(query)
    );
  }, [search]);

  return (
    <main className="safe-yatra-page">
      <section className="safe-yatra-hero">
        <div className="safe-yatra-eyebrow">
          BHARATVERSE · WOMEN'S TRAVEL
        </div>

        <h1>
          Travel with
          <span> confidence.</span>
        </h1>

        <p className="safe-yatra-intro">
          Explore destination information, discover available support
          facilities and prepare for a more informed journey.
        </p>

        <div className="safe-yatra-search-wrap">
          <label htmlFor="safe-yatra-search">
            FIND YOUR DESTINATION
          </label>

          <input
            id="safe-yatra-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by destination or city..."
          />
        </div>
      </section>

      <section className="safe-yatra-destinations">
        <div className="safe-yatra-section-heading">
          <div>
            <p className="safe-yatra-kicker">PLAN WITH INFORMATION</p>
            <h2>Explore destinations</h2>
          </div>

          <span className="safe-yatra-count">
            {filteredPlaces.length} destinations
          </span>
        </div>

        {filteredPlaces.length > 0 ? (
          <div className="safe-yatra-grid">
            {filteredPlaces.map((place) => (
              <Link
                key={place.id}
                to={`/safe-yatra/${place.id}`}
                className="safe-yatra-card"
              >
                <div className="safe-yatra-card-image">
                  <img src={place.image} alt={place.name} loading="lazy" />

                  <span className="safe-yatra-card-location">
                    {place.city}
                  </span>
                </div>

                <div className="safe-yatra-card-content">
                  <h3>{place.name}</h3>

                  <p className="safe-yatra-card-description">
                    {place.description}
                  </p>

                  <div className="safe-yatra-card-support">
                    {getSupportPreview(place).map((item) => (
                      <div
                        className="safe-yatra-support-item"
                        key={item.label}
                      >
                        <span>{item.label}</span>
                        <strong>{item.value}</strong>
                      </div>
                    ))}
                  </div>

                  <span className="safe-yatra-card-link">
                    View destination information
                    <span aria-hidden="true">→</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="safe-yatra-empty">
            <h3>No destinations found</h3>
            <p>Try searching with another destination or city name.</p>
          </div>
        )}
      </section>

      <section className="safe-yatra-disclaimer">
        <span className="safe-yatra-disclaimer-mark">i</span>
        <div>
          <h3>Know what the information means</h3>
          <p>
            Facility and support details are based on the information
            currently stored in BharatVerse. They are not live updates
            or independently verified guarantees. Please confirm
            availability with local authorities or service providers
            before travelling.
          </p>
        </div>
      </section>
    </main>
  );
}
