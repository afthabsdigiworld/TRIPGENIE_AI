
import React, { useState, useEffect } from "react";
import api from "../services/api";
import "./Hotels.css";

const hotelImages = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900",
  "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=900",
  "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=900",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=900",
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=900",
  "https://images.unsplash.com/photo-1563911302283-d2bc129e7570?w=900",
];

const overpassServers = [
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.vk.com/osm/tools/overpass/api/interpreter",
  "https://overpass-api.de/api/interpreter",
];

function getAccessToken() {
  return (
    localStorage.getItem("access") ||
    sessionStorage.getItem("access")
  );
}

function Hotels() {
  const [form, setForm] = useState({
    destination: "",
    checkIn: "",
    checkOut: "",
    budget: "",
    guests: "2",
    rooms: "1",
  });

  const [hotels, setHotels] = useState([]);
  const [savedHotels, setSavedHotels] = useState([]);

  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const [error, setError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [searchedPlace, setSearchedPlace] = useState("");

  const [savingHotel, setSavingHotel] = useState(null);
  const [deletingHotel, setDeletingHotel] = useState(null);

  const today = new Date().toISOString().split("T")[0];

  const updateForm = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  // LOAD SAVED HOTELS FROM DATABASE

  const loadSavedHotels = async () => {
    const token = getAccessToken();

    if (!token) {
      setSavedHotels([]);
      return;
    }

    try {
      const response = await api.get("trips/saved-hotels/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = response.data;

      setSavedHotels(
        Array.isArray(data)
          ? data
          : Array.isArray(data.results)
          ? data.results
          : []
      );
    } catch (err) {
      console.error(
        "Unable to load saved hotels:",
        err.response?.data || err.message
      );
    }
  };

  // LOAD SAVED HOTELS WHEN PAGE OPENS

  useEffect(() => {
    loadSavedHotels();
  }, []);

  // GET DESTINATION COORDINATES

  const getCoordinates = async (place) => {
    const url =
      `https://photon.komoot.io/api/?q=${encodeURIComponent(place)}&limit=1`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Destination search failed.");
    }

    const data = await response.json();
    const feature = data.features?.[0];

    if (!feature) {
      throw new Error(
        "Destination not found. Please check the place name."
      );
    }

    const [longitude, latitude] =
      feature.geometry.coordinates;

    const properties = feature.properties || {};

    return {
      latitude,
      longitude,
      name: [
        properties.name,
        properties.state,
        properties.country,
      ]
        .filter(Boolean)
        .join(", ") || place,
    };
  };

  // SEARCH PUBLIC HOTEL LISTINGS

 const getHotels = async (latitude, longitude) => {
  const query = `
    [out:json][timeout:25];
    (
      node(around:15000,${latitude},${longitude})["tourism"~"hotel|hostel|guest_house|motel|apartment|resort"];
      way(around:15000,${latitude},${longitude})["tourism"~"hotel|hostel|guest_house|motel|apartment|resort"];
      relation(around:15000,${latitude},${longitude})["tourism"~"hotel|hostel|guest_house|motel|apartment|resort"];
    );
    out center tags;
  `;

  let lastError = null;

  for (const server of overpassServers) {
    try {
      console.log("Trying hotel server:", server);

      const response = await fetch(server, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        body: `data=${encodeURIComponent(query)}`,
      });

      const responseText = await response.text();

      if (!response.ok) {
        throw new Error(`Server HTTP ${response.status}`);
      }

      if (
        responseText.trim().startsWith("<") ||
        responseText.includes("<?xml")
      ) {
        throw new Error("Server returned XML instead of JSON.");
      }

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error("Server returned invalid JSON.");
      }

      if (!Array.isArray(data.elements)) {
        throw new Error("Hotel data format is invalid.");
      }

      console.log("Hotel data loaded from:", server);

      return data.elements;
    } catch (err) {
      lastError = err;

      console.warn(
        "Hotel server failed:",
        server,
        err.message
      );
    }
  }

  throw new Error(
    "All hotel listing servers are temporarily unavailable. Please try again later."
  );
};

  // SEARCH HOTELS

  const searchHotels = async (e) => {
    e.preventDefault();

    if (!form.destination.trim()) {
      setError("Please enter a destination.");
      return;
    }

    if (
      form.checkIn &&
      form.checkOut &&
      form.checkOut <= form.checkIn
    ) {
      setError("Check-out date must be after check-in date.");
      return;
    }

    setLoading(true);
    setError("");
    setHotels([]);
    setSearched(false);
    setSaveMessage("");

    try {
      const place = await getCoordinates(
        form.destination.trim()
      );

      setSearchedPlace(place.name);

      const elements = await getHotels(
        place.latitude,
        place.longitude
      );

      const uniqueHotels = [];
      const seenNames = new Set();

      elements.forEach((item) => {
        const tags = item.tags || {};

        const name =
          tags.name || tags["name:en"];

        if (!name) return;

        const key = name.toLowerCase();

        if (seenNames.has(key)) return;

        seenNames.add(key);

        const lat =
          item.lat ?? item.center?.lat;

        const lon =
          item.lon ?? item.center?.lon;

        if (lat == null || lon == null) return;

        const address = [
          tags["addr:street"],
          tags["addr:city"],
          tags["addr:state"],
          tags["addr:country"],
        ]
          .filter(Boolean)
          .join(", ");

        let website =
          tags.website ||
          tags["contact:website"] ||
          "";

        if (
          website &&
          !/^https?:\/\//i.test(website)
        ) {
          website = `https://${website}`;
        }

        uniqueHotels.push({
          id: `${item.type}-${item.id}`,
          osm_id: `${item.type}-${item.id}`,
          name,
          type: (tags.tourism || "hotel").replaceAll("_", " "),
          address: address || place.name,
          latitude: lat,
          longitude: lon,
          website,
          phone:
            tags.phone ||
            tags["contact:phone"] ||
            "",
          image:
            hotelImages[
              uniqueHotels.length % hotelImages.length
            ],
        });
      });

      setHotels(uniqueHotels.slice(0, 6));
      setSearched(true);

      if (uniqueHotels.length === 0) {
        setError(
          "No hotels with public map listings were found nearby. Try another destination."
        );
      }

      await loadSavedHotels();
    } catch (err) {
      console.error("Hotel search error:", err);

      setError(
        err.message ||
        "Unable to find hotels right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // CHECK WHETHER HOTEL IS ALREADY SAVED

  const isHotelSaved = (hotel) =>
    savedHotels.some(
      (item) =>
        String(item.osm_id) === String(hotel.osm_id) &&
        item.destination === searchedPlace
    );

  // SAVE HOTEL TO MYSQL ONLY WHEN BUTTON IS CLICKED

  const saveHotel = async (hotel) => {
    const token = getAccessToken();

    if (!token) {
      setSaveMessage("Please login before saving hotels.");
      return;
    }

    if (isHotelSaved(hotel)) {
      setSaveMessage("This hotel is already saved.");
      return;
    }

    setSavingHotel(hotel.id);
    setSaveMessage("");

    try {
      const payload = {
        destination: searchedPlace,
        hotel_name: hotel.name,
        hotel_type: hotel.type,
        address: hotel.address,
        check_in: form.checkIn || null,
        check_out: form.checkOut || null,
        budget: form.budget || null,
        guests: Number(form.guests),
        rooms: Number(form.rooms),
        latitude: hotel.latitude,
        longitude: hotel.longitude,
        website: hotel.website,
        phone: hotel.phone,
        image: hotel.image,
        osm_id: hotel.osm_id,
      };

      const response = await api.post(
        "trips/saved-hotels/",
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSavedHotels((previous) => [
        response.data,
        ...previous,
      ]);

      setSaveMessage(
        `${hotel.name} saved successfully!`
      );
    } catch (err) {
      console.error(
        "Hotel save error:",
        err.response?.data || err.message
      );

      if (err.response?.status === 401) {
        setSaveMessage(
          "Your login session expired. Please login again."
        );
      } else {
        setSaveMessage(
          JSON.stringify(err.response?.data) ||
          "Unable to save hotel. Please check backend fields."
        );
      }
    } finally {
      setSavingHotel(null);
    }
  };

  // DELETE SAVED HOTEL

  const deleteSavedHotel = async (hotelId) => {
    const token = getAccessToken();

    if (!token) {
      setSaveMessage("Please login first.");
      return;
    }

    setDeletingHotel(hotelId);

    try {
      await api.delete(
        `trips/saved-hotels/${hotelId}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSavedHotels((previous) =>
        previous.filter(
          (item) => item.id !== hotelId
        )
      );

      setSaveMessage("Saved hotel removed successfully.");
    } catch (err) {
      console.error(
        "Delete hotel error:",
        err.response?.data || err.message
      );

      setSaveMessage(
        "Unable to remove saved hotel."
      );
    } finally {
      setDeletingHotel(null);
    }
  };

  // HOTEL LINKS

  const getMapLink = (hotel) =>
    `https://www.google.com/maps/search/?api=1&query=${hotel.latitude},${hotel.longitude}`;

  const getHotelSearchLink = (hotel) =>
    `https://www.google.com/search?q=${encodeURIComponent(
      hotel.name + " " + searchedPlace + " official website"
    )}`;

  return (
    <div className="hotels-page">

      {/* HERO */}

      <section className="hotels-hero">
        <div className="hotels-hero-content">
          <span className="hotels-eyebrow">
            TRIPGENIE AI • STAY FINDER
          </span>

          <h1>
            Find Your Perfect <span>Stay.</span>
          </h1>

          <p>
            Discover hotels around your destination and
            explore places to stay for your next adventure.
          </p>
        </div>
      </section>

      <main className="hotels-container">

        {/* SEARCH FORM */}

        <form
          className="hotel-search-card"
          onSubmit={searchHotels}
        >
          <div className="hotel-form-heading">
            <div>
              <span className="hotel-small-label">
                PLAN YOUR STAY
              </span>

              <h2>Search Hotels</h2>
            </div>

            <span className="hotel-heading-icon">⌂</span>
          </div>

          <div className="hotel-form-grid">

            <div className="hotel-field hotel-destination-field">
              <label>Destination</label>

              <input
                type="text"
                name="destination"
                placeholder="e.g. Dubai, London, Paris"
                value={form.destination}
                onChange={updateForm}
                required
              />
            </div>

            <div className="hotel-field">
              <label>Check-in</label>

              <input
                type="date"
                name="checkIn"
                min={today}
                value={form.checkIn}
                onChange={updateForm}
              />
            </div>

            <div className="hotel-field">
              <label>Check-out</label>

              <input
                type="date"
                name="checkOut"
                min={form.checkIn || today}
                value={form.checkOut}
                onChange={updateForm}
              />
            </div>

            <div className="hotel-field">
              <label>Total budget (₹)</label>

              <input
                type="number"
                name="budget"
                min="0"
                placeholder="e.g. 20000"
                value={form.budget}
                onChange={updateForm}
              />
            </div>

            <div className="hotel-field">
              <label>Guests</label>

              <select
                name="guests"
                value={form.guests}
                onChange={updateForm}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "Guest" : "Guests"}
                  </option>
                ))}
              </select>
            </div>

            <div className="hotel-field">
              <label>Rooms</label>

              <select
                name="rooms"
                value={form.rooms}
                onChange={updateForm}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === 1 ? "Room" : "Rooms"}
                  </option>
                ))}
              </select>
            </div>

          </div>

          <button
            className="hotel-search-button"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Searching hotels..."
              : "⌕ Explore Hotels"}
          </button>

          {error && (
            <p className="hotel-error">{error}</p>
          )}
        </form>

        {/* LOADING */}

        {loading && (
          <div className="hotel-loading">
            <div className="hotel-spinner"></div>

            <h3>Finding stays for you...</h3>

            <p>
              Searching public hotel listings around your destination.
            </p>
          </div>
        )}

        {/* SAVE MESSAGE */}

        {saveMessage && (
          <p className="hotel-save-message" role="status">
            {saveMessage}
          </p>
        )}

        {/* SEARCH RESULTS */}

        {searched && !loading && hotels.length > 0 && (
          <section className="hotel-results">

            <div className="hotel-results-heading">
              <div>
                <span className="hotel-small-label">
                  YOUR DESTINATION
                </span>

                <h2>Stays in {searchedPlace}</h2>

                <p>
                  {hotels.length} hotel listings found
                </p>
              </div>

              <span className="hotel-results-count">
                {hotels.length} Places
              </span>
            </div>

            <div className="hotel-results-grid">

              {hotels.map((hotel) => (
                <article
                  className="hotel-card"
                  key={hotel.id}
                >
                  <div className="hotel-image-wrap">
                    <img
                      src={hotel.image}
                      alt={`Illustrative accommodation for ${hotel.name}`}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />

                    <span className="hotel-type-tag">
                      {hotel.type}
                    </span>
                  </div>

                  <div className="hotel-card-content">

                    <h3>{hotel.name}</h3>

                    <p className="hotel-location">
                      <span>⌖</span> {hotel.address}
                    </p>

                    <div className="hotel-price-info">
                      <span className="hotel-price-label">
                        Room price
                      </span>

                      <strong>Check current price</strong>

                      <small>
                        Live rates are not available from this free listing.
                      </small>
                    </div>

                    <div className="hotel-card-actions">
                      <a
                        href={
                          hotel.website ||
                          getHotelSearchLink(hotel)
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="hotel-website-link"
                      >
                        {hotel.website
                          ? "Official Website ↗"
                          : "Find Website ↗"}
                      </a>

                      <a
                        href={getMapLink(hotel)}
                        target="_blank"
                        rel="noreferrer"
                        className="hotel-map-link"
                      >
                        View Map
                      </a>
                    </div>

                    {hotel.phone && (
                      <p className="hotel-phone">
                        ☎ {hotel.phone}
                      </p>
                    )}

                    <button
                      type="button"
                      className="hotel-search-button"
                      disabled={
                        savingHotel === hotel.id ||
                        isHotelSaved(hotel)
                      }
                      onClick={() => saveHotel(hotel)}
                    >
                      {savingHotel === hotel.id
                        ? "Saving..."
                        : isHotelSaved(hotel)
                        ? "✓ Saved"
                        : "♡ Save Hotel"}
                    </button>

                  </div>
                </article>
              ))}

            </div>

            <div className="hotel-data-note">
              <strong>About hotel prices:</strong>{" "}
              Hotel names and map locations come from
              OpenStreetMap contributors. Room rates,
              availability, taxes and booking conditions
              must be checked with the property or booking
              provider. Images are illustrative, not
              verified photos of the listed hotels.
            </div>

          </section>
        )}

        {/* EMPTY STATE */}

        {!searched && !loading && (
          <section className="hotel-empty-state">
            <div className="hotel-empty-icon">✦</div>

            <h2>Your next stay starts here</h2>

            <p>
              Enter a destination above to discover nearby
              hotel listings, locations and website links.
            </p>
          </section>
        )}

        {/* MY SAVED HOTELS */}

        <section className="hotel-results saved-hotels-section">

          <div className="hotel-results-heading">
            <div>
              <span className="hotel-small-label">
                YOUR COLLECTION
              </span>

              <h2>My Saved Hotels</h2>

              <p>
                {savedHotels.length} saved hotels
              </p>
            </div>
          </div>

          {savedHotels.length === 0 ? (
            <div className="hotel-empty-state">
              <div className="hotel-empty-icon">♡</div>

              <h2>No saved hotels yet</h2>

              <p>
                Search for hotels and click Save Hotel to add
                them to your personal collection.
              </p>
            </div>
          ) : (
            <div className="hotel-results-grid">

              {savedHotels.map((hotel) => (
                <article
                  className="hotel-card"
                  key={hotel.id}
                >
                  <div className="hotel-image-wrap">
                    <img
                      src={hotel.image || hotelImages[0]}
                      alt={hotel.hotel_name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.src = hotelImages[0];
                      }}
                    />
                  </div>

                  <div className="hotel-card-content">

                    <h3>{hotel.hotel_name}</h3>

                    <p className="hotel-location">
                      {hotel.destination}
                    </p>

                    <p className="hotel-location">
                      {hotel.address}
                    </p>

                    {hotel.check_in && (
                      <p className="hotel-phone">
                        Check-in: {hotel.check_in}
                      </p>
                    )}

                    {hotel.check_out && (
                      <p className="hotel-phone">
                        Check-out: {hotel.check_out}
                      </p>
                    )}

                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${hotel.latitude},${hotel.longitude}`}
                      target="_blank"
                      rel="noreferrer"
                      className="hotel-map-link"
                    >
                      View Map ↗
                    </a>

                    <button
                      type="button"
                      className="hotel-search-button"
                      disabled={deletingHotel === hotel.id}
                      onClick={() =>
                        deleteSavedHotel(hotel.id)
                      }
                    >
                      {deletingHotel === hotel.id
                        ? "Removing..."
                        : "Remove Saved Hotel"}
                    </button>

                  </div>
                </article>
              ))}

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default Hotels;
