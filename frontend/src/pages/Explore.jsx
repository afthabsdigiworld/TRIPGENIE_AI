
import { useEffect, useState } from "react";
import "./Explore.css";

const featuredPlaces = [
  {
    name: "Paris",
    country: "France",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=85",
    label: "City of Romance",
  },
  {
    name: "Bali",
    country: "Indonesia",
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85",
    label: "Tropical Paradise",
  },
  {
    name: "Kyoto",
    country: "Japan",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=85",
    label: "Cultural Escape",
  },
  {
    name: "Swiss Alps",
    country: "Switzerland",
    image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=900&q=85",
    label: "Mountain Adventure",
  },
];

function Explore() {
  const [query, setQuery] = useState("");
  const [places, setPlaces] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [photos, setPhotos] = useState([]);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState("");

  // Worldwide location search using Photon
  useEffect(() => {
    if (selectedPlace || query.trim().length < 3) {
      setPlaces([]);
      setLoading(false);
      setError("");
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(
          query.trim()
        )}&limit=8`;

        const response = await fetch(url, {
          signal: controller.signal,
        });

        if (!response.ok) throw new Error("Search failed");

        const data = await response.json();

        if (!controller.signal.aborted) {
          setPlaces(data.features || []);
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Unable to search. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 450);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, selectedPlace]);

  const getPlaceName = (properties) => {
    return [
      properties.name,
      properties.city,
      properties.state,
      properties.country,
    ]
      .filter(Boolean)
      .filter((value, index, array) => array.indexOf(value) === index)
      .join(", ");
  };

  const choosePlace = (place) => {
    setSelectedPlace(place);
    setQuery(getPlaceName(place.properties));
    setPlaces([]);
    setPhotos([]);
    setError("");
    setPhotoError("");
  };

  // Destination-specific photos from Wikimedia Commons
  useEffect(() => {
    if (!selectedPlace) {
      setPhotos([]);
      setPhotoLoading(false);
      setPhotoError("");
      return;
    }

    const controller = new AbortController();

    const loadPhotos = async () => {
      try {
        setPhotoLoading(true);
        setPhotos([]);
        setPhotoError("");

        const properties = selectedPlace.properties;
        const placeName =
          properties.name || properties.city || properties.state || "";
        const country = properties.country || "";

        if (!placeName) throw new Error("Destination name unavailable");

        const searchTerms = [
          `${placeName} ${country}`,
          `${placeName} tourist attractions`,
          `${placeName} landmarks`,
        ];

        const searchPhotos = async (term) => {
          const params = new URLSearchParams({
            action: "query",
            generator: "search",
            gsrsearch: term,
            gsrnamespace: "6",
            gsrlimit: "12",
            prop: "imageinfo",
            iiprop: "url|extmetadata|mime",
            iiurlwidth: "650",
            format: "json",
            origin: "*",
          });

          const response = await fetch(
            `https://commons.wikimedia.org/w/api.php?${params}`,
            { signal: controller.signal }
          );

          if (!response.ok) return [];

          const data = await response.json();
          return Object.values(data.query?.pages || {});
        };

        const results = await Promise.all(
          searchTerms.map(searchPhotos)
        );

        if (controller.signal.aborted) return;

        const uniquePages = [
          ...new Map(
            results.flat().map((page) => [page.pageid, page])
          ).values(),
        ];

        const formattedPhotos = uniquePages
          .filter((page) => {
            const info = page.imageinfo?.[0];
            return (
              info?.thumburl &&
              info?.mime?.startsWith("image/")
            );
          })
          .map((page) => {
            const info = page.imageinfo[0];

            return {
              id: page.pageid,
              title: page.title.replace("File:", ""),
              image: info.thumburl,
              page: info.descriptionurl,
              license:
                info.extmetadata?.LicenseShortName?.value ||
                "See image details",
            };
          });

        if (!controller.signal.aborted) {
          setPhotos(formattedPhotos.slice(0, 9));

          if (formattedPhotos.length === 0) {
            setPhotoError(`No photos found for ${placeName}.`);
          }
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setPhotoError("Unable to load destination photos.");
        }
      } finally {
        if (!controller.signal.aborted) setPhotoLoading(false);
      }
    };

    loadPhotos();
    return () => controller.abort();
  }, [selectedPlace]);

  const clearSearch = () => {
    setQuery("");
    setSelectedPlace(null);
    setPlaces([]);
    setPhotos([]);
    setError("");
    setPhotoError("");
  };

  return (
    <main className="explore-page">

      {/* EXPLORE HERO */}
      <section className="explore-hero">
        <div className="explore-hero-bg" />

        <div className="explore-hero-content">
          <span className="explore-tag">
            ✦ YOUR WORLD, WITHOUT LIMITS
          </span>

          <h1>
            Discover Places.
            <br />
            <span>Collect Memories.</span>
          </h1>

          <p>
            From iconic cities to hidden escapes, discover
            extraordinary destinations across the world.
          </p>

          <div className="explore-search">
            <span className="search-icon">⌕</span>

            <input
              type="text"
              placeholder="Where would you love to explore?"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedPlace(null);
              }}
            />

            {query && (
              <button
                className="clear-search"
                onClick={clearSearch}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          {loading && (
            <p className="search-message">
              Finding destinations around the world...
            </p>
          )}

          {error && <p className="search-error">{error}</p>}

          {!loading && query.trim().length > 0 &&
            query.trim().length < 3 && (
              <p className="search-message">
                Type at least 3 characters.
              </p>
            )}

          {places.length > 0 && (
            <div className="place-results">
              {places.map((place, index) => (
                <button
                  className="place-result"
                  key={`${getPlaceName(place.properties)}-${index}`}
                  onClick={() => choosePlace(place)}
                >
                  <span className="place-pin">⌖</span>
                  <span>
                    <strong>
                      {place.properties.name || "Unknown place"}
                    </strong>
                    <small>{getPlaceName(place.properties)}</small>
                  </span>
                  <span className="result-arrow">↗</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="explore-hero-bottom">
          <span>✦ EXPLORE MORE. EXPERIENCE MORE.</span>
          <span>DISCOVER YOUR NEXT STORY ↓</span>
        </div>
      </section>

      {/* SELECTED DESTINATION */}
      {selectedPlace && (
        <section className="selected-place">
          <div>
            <span className="explore-section-label">
              ✦ YOUR SELECTED DESTINATION
            </span>
            <h2>{getPlaceName(selectedPlace.properties)}</h2>
            <p>
              Coordinates:{" "}
              {selectedPlace.geometry.coordinates[1].toFixed(4)},{" "}
              {selectedPlace.geometry.coordinates[0].toFixed(4)}
            </p>
          </div>

          <button className="change-destination" onClick={clearSearch}>
            Change destination ↗
          </button>
        </section>
      )}

      {/* DESTINATION PHOTOS */}
      {selectedPlace && (
        <section className="destination-photos">
          <div className="photo-heading">
            <span className="explore-section-label">
              ✦ DESTINATION PHOTOGRAPHY
            </span>
            <h2>
              The Beauty of{" "}
              <span>
                {selectedPlace.properties.name ||
                  selectedPlace.properties.city}
              </span>
            </h2>
            <p>
              Explore photographs and landmarks connected to your destination.
            </p>
          </div>

          {photoLoading && (
            <div className="photo-loading">
              <div className="photo-spinner" />
              <p>Discovering destination photographs...</p>
            </div>
          )}

          {photoError && !photoLoading && (
            <div className="photo-empty">
              <span>📷</span>
              <p>{photoError}</p>
            </div>
          )}

          {!photoLoading && photos.length > 0 && (
            <>
              <div className="photo-grid">
                {photos.map((photo, index) => (
                  <a
                    className="photo-card"
                    href={photo.page}
                    target="_blank"
                    rel="noreferrer"
                    key={photo.id}
                  >
                    <div className="photo-image">
                      <img
                        src={photo.image}
                        alt={photo.title}
                        loading={index < 3 ? "eager" : "lazy"}
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.closest(
                            ".photo-card"
                          ).style.display = "none";
                        }}
                      />
                      <span className="photo-open">↗</span>
                    </div>
                    <div className="photo-info">
                      <span>{photo.title}</span>
                      <small>{photo.license}</small>
                    </div>
                  </a>
                ))}
              </div>

              <p className="photo-credit">
                Images from Wikimedia Commons. Open each image
                to view its source and license.
              </p>
            </>
          )}
        </section>
      )}

      {/* FEATURED DESTINATIONS */}
      {!selectedPlace && (
        <section className="featured-explore">
          <div className="explore-section-heading">
            <div>
              <span className="explore-section-label">
                ✦ INSPIRATION FOR YOUR NEXT JOURNEY
              </span>
              <h2>
                Explore the <span>Extraordinary.</span>
              </h2>
              <p>
                A few beautiful places to inspire your next adventure.
              </p>
            </div>
          </div>

          <div className="featured-grid">
            {featuredPlaces.map((place, index) => (
              <button
                className="featured-card"
                key={place.name}
                style={{ "--delay": `${index * 100}ms` }}
                onClick={() => setQuery(place.name)}
              >
                <img
                  src={place.image}
                  alt={`${place.name}, ${place.country}`}
                  loading="lazy"
                />
                <div className="featured-overlay">
                  <span>{place.label}</span>
                  <h3>{place.name}</h3>
                  <p>⌖ {place.country}</p>
                </div>
                <span className="featured-arrow">↗</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* DISCOVER MORE */}
      {!selectedPlace && (
        <section className="explore-bottom">
          <span>✦ THE WORLD IS WAITING</span>
          <h2>
            Where will your
            <br />
            <i>story begin?</i>
          </h2>
          <p>Search any destination and discover its beauty.</p>
          <button
            onClick={() => {
              document.querySelector(".explore-search input")?.focus();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Find Your Destination ↗
          </button>
        </section>
      )}

      <div className="map-credit">
        Location data © OpenStreetMap contributors
      </div>
    </main>
  );
}

export default Explore;
