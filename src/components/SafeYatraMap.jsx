import { useEffect, useMemo, useState } from "react";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./SafeYatraMap.css";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const SEARCH_RADIUS_METRES = 2000;

const FILTERS = [
  { id: "toilet", label: "Public toilets" },
  { id: "police", label: "Police" },
  { id: "medical", label: "Medical" },
  { id: "accommodation", label: "Accommodation" },
];

function getFacilityGroup(category) {
  const value = String(category || "").toLowerCase();

  if (value.includes("toilet") || value.includes("restroom")) return "toilet";
  if (value.includes("police")) return "police";

  if (
    value.includes("hospital") ||
    value.includes("clinic") ||
    value.includes("medical")
  ) {
    return "medical";
  }

  if (
    value.includes("hotel") ||
    value.includes("hostel") ||
    value.includes("guest") ||
    value.includes("motel") ||
    value.includes("accommodation")
  ) {
    return "accommodation";
  }

  return null;
}

function createFacilityIcon(group) {
  const symbols = {
    toilet: "WC",
    police: "P",
    medical: "+",
    accommodation: "H",
  };

  return L.divIcon({
    className: "safe-yatra-map-marker-shell",
    html: `<span class="safe-yatra-map-marker safe-yatra-map-marker--${group}">${symbols[group] || "•"}</span>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -17],
  });
}

function FitFacilities({ facilities, destination }) {
  const map = useMap();

  useEffect(() => {
    if (facilities.length > 0) {
      const points = [
        [destination.lat, destination.lng],
        ...facilities.map((item) => [item.latitude, item.longitude]),
      ];

      map.fitBounds(points, {
        padding: [32, 32],
        maxZoom: 15,
      });
    } else {
      map.setView([destination.lat, destination.lng], 14);
    }
  }, [destination.lat, destination.lng, facilities, map]);

  return null;
}

export default function SafeYatraMap({
  latitude,
  longitude,
  destinationName = "Selected destination",
}) {
  const [facilities, setFacilities] = useState([]);
  const [activeFilters, setActiveFilters] = useState(
    FILTERS.map((filter) => filter.id),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const destination = useMemo(
    () => ({
      lat: Number(latitude),
      lng: Number(longitude),
    }),
    [latitude, longitude],
  );

  useEffect(() => {
    if (
      !Number.isFinite(destination.lat) ||
      !Number.isFinite(destination.lng)
    ) {
      setError("Destination coordinates are not available.");
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();

    async function loadFacilities() {
      setLoading(true);
      setError("");

      if (!API_BASE_URL) {
        setError("The facilities service is not configured.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/safe-yatra/facilities`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              latitude: destination.lat,
              longitude: destination.lng,
              radius: SEARCH_RADIUS_METRES,
            }),
            signal: controller.signal,
          },
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.detail ||
              data.error ||
              "Nearby facilities could not be loaded.",
          );
        }

        if (
          data.status !== "success" ||
          !Array.isArray(data.facilities)
        ) {
          throw new Error(
            "The facilities service returned an unexpected response.",
          );
        }

        setFacilities(data.facilities);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError(
            requestError.message ||
              "Nearby facilities could not be loaded.",
          );
          setFacilities([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadFacilities();

    return () => controller.abort();
  }, [destination.lat, destination.lng]);

  const visibleFacilities = useMemo(
    () =>
      facilities.filter((facility) =>
        activeFilters.includes(
          getFacilityGroup(facility.category),
        ),
      ),
    [activeFilters, facilities],
  );

  function toggleFilter(filterId) {
    setActiveFilters((current) =>
      current.includes(filterId)
        ? current.filter((item) => item !== filterId)
        : [...current, filterId],
    );
  }

  if (
    !Number.isFinite(destination.lat) ||
    !Number.isFinite(destination.lng)
  ) {
    return (
      <section className="safe-yatra-map-panel">
        <p className="safe-yatra-map-message" role="status">
          Destination coordinates are not available for this map.
        </p>
      </section>
    );
  }

  return (
    <section
      className="safe-yatra-map-panel"
      aria-label="Nearby safety facilities map"
    >
      <div className="safe-yatra-map-heading">
        <div>
          <p className="safe-yatra-map-kicker">
            NEARBY SUPPORT
          </p>

          <h3>
            Facilities around {destinationName}
          </h3>

          <p className="safe-yatra-map-subtitle">
            Explore mapped facilities within 2 km of this destination.
          </p>
        </div>

        <span className="safe-yatra-map-count">
          {loading
            ? "Loading…"
            : `${visibleFacilities.length} mapped`}
        </span>
      </div>

      <div
        className="safe-yatra-map-filters"
        aria-label="Filter map facilities"
      >
        {FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className={`safe-yatra-map-filter ${
              activeFilters.includes(filter.id)
                ? "is-active"
                : ""
            }`}
            aria-pressed={activeFilters.includes(filter.id)}
            onClick={() => toggleFilter(filter.id)}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="safe-yatra-map-message" role="status">
          {error}
        </p>
      )}

      <div className="safe-yatra-map-canvas">
        <MapContainer
          center={[destination.lat, destination.lng]}
          zoom={14}
          scrollWheelZoom={false}
          className="safe-yatra-leaflet-map"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <CircleMarker
            center={[destination.lat, destination.lng]}
            radius={9}
            pathOptions={{
              color: "#ffffff",
              weight: 2,
              fillColor: "#e99a32",
              fillOpacity: 1,
            }}
          >
            <Popup>
              <strong>{destinationName}</strong>
              <br />
              Selected destination
            </Popup>
          </CircleMarker>

          {visibleFacilities.map((facility) => {
            const group = getFacilityGroup(facility.category);

            if (!group) return null;

            return (
              <Marker
                key={facility.id}
                position={[
                  facility.latitude,
                  facility.longitude,
                ]}
                icon={createFacilityIcon(group)}
              >
                <Popup>
                  <strong>
                    {facility.name || "Unnamed mapped facility"}
                  </strong>

                  <br />
                  {facility.category}

                  <br />

                  {Number.isFinite(Number(facility.distance_m))
                    ? `${Math.round(Number(facility.distance_m))} m away`
                    : "Distance unavailable"}

                  <br />

                  <small>
                    OpenStreetMap entry · Not independently verified
                  </small>
                </Popup>
              </Marker>
            );
          })}

          <FitFacilities
            facilities={visibleFacilities}
            destination={destination}
          />
        </MapContainer>
      </div>

      {loading && (
        <p className="safe-yatra-map-footnote" role="status">
          Loading nearby OpenStreetMap entries…
        </p>
      )}

      {!loading &&
        !error &&
        visibleFacilities.length === 0 && (
          <p className="safe-yatra-map-footnote">
            No facilities match the selected filters in this area.
          </p>
        )}

      <p className="safe-yatra-map-disclaimer">
        Map entries may be incomplete or outdated. Their operation,
        availability and safety have not been independently verified.
        In an emergency, contact local emergency services rather than
        relying on this map. Pink Toilets will appear only when
        separately verified records are connected.
      </p>
    </section>
  );
}