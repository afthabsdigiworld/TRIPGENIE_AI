
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./MyTrips.css";

const filters = ["All Trips", "Planning", "Upcoming", "Completed"];

const defaultImage =
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&auto=format&fit=crop";

function getAccessToken() {
  return (
    localStorage.getItem("access") ||
    localStorage.getItem("accessToken") ||
    sessionStorage.getItem("access") ||
    sessionStorage.getItem("accessToken")
  );
}

function formatDate(date) {
  if (!date) return "Date not set";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatBudget(amount) {
  if (amount === null || amount === undefined || amount === "") {
    return "Not set";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

function calculateDays(startDate, endDate) {
  if (!startDate || !endDate) return null;

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);
  const difference = Math.round((end - start) / (1000 * 60 * 60 * 24));

  return difference >= 0 ? difference + 1 : null;
}

function mapTrip(item) {
  const destination = item.place || "Unknown destination";

  return {
    id: item.id,
    destination,
    country: item.country || "",
    date: item.start_date,
    days: calculateDays(item.start_date, item.end_date),
    travellers: null,
    budget: item.budget,
    status: item.status || "Planning",
    image: defaultImage,
    description: item.notes || "Your saved travel journey.",
  };
}

export default function MyTrips() {
  const [trips, setTrips] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All Trips");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load trips from Django database
  const loadTrips = async () => {
    const token = getAccessToken();

    if (!token) {
      setError("Please login to view your saved trips.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get("trips/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.results || [];

      setTrips(data.map(mapTrip));
    } catch (err) {
      console.error("My Trips loading error:", err);

      if (err.response?.status === 401) {
        setError("Login session expired. Please login again.");
      } else {
        setError(
          err.response?.data?.detail ||
          "Unable to load trips. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrips();
  }, []);

  const filteredTrips = useMemo(() => {
    return trips.filter((trip) => {
      const matchesFilter =
        activeFilter === "All Trips" || trip.status === activeFilter;

      const matchesSearch = trip.destination
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [trips, activeFilter, search]);

  const upcomingCount = trips.filter(
    (trip) => trip.status === "Upcoming"
  ).length;

  const completedCount = trips.filter(
    (trip) => trip.status === "Completed"
  ).length;

  const deleteTrip = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this trip?"
    );

    if (!confirmed) return;

    const token = getAccessToken();

    try {
      await api.delete(`trips/${id}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTrips((currentTrips) =>
        currentTrips.filter((trip) => trip.id !== id)
      );
    } catch (err) {
      console.error("Trip delete error:", err);
      alert(
        err.response?.data?.detail ||
        "Unable to delete this trip. Please try again."
      );
    }
  };

  return (
    <main className="mytrips-page">
      <section className="mytrips-hero">
        <div className="mytrips-hero-content">
          <span className="mytrips-eyebrow">
            <span className="eyebrow-line"></span>
            YOUR TRAVEL COLLECTION
          </span>

          <h1>
            Every journey has
            <br />
            <span>a story.</span>
          </h1>

          <p>
            All your travel plans, favourite destinations and unforgettable
            journeys — together in one place.
          </p>

          <Link to="/trip-planner" className="mytrips-create-btn">
            + Plan a New Trip
          </Link>
        </div>

        <div className="mytrips-hero-image">
          <img src={defaultImage} alt="Beautiful mountain destination" />
          <div className="hero-image-overlay"></div>
          <div className="hero-image-caption">
            <span>THE WORLD IS WAITING</span>
            <strong>Your next adventure starts here.</strong>
          </div>
        </div>
      </section>

      <section className="mytrips-content">
        <div className="mytrips-heading-row">
          <div>
            <span className="mytrips-section-label">YOUR DASHBOARD</span>
            <h2>My Trips</h2>
            <p>Keep track of all your travel adventures.</p>
          </div>

          <Link to="/explore" className="explore-more-link">
            Explore destinations <span>↗</span>
          </Link>
        </div>

        <div className="mytrips-stats">
          <div className="trip-stat-card">
            <div className="trip-stat-icon">✈</div>
            <div>
              <span>Total Trips</span>
              <strong>{trips.length}</strong>
            </div>
          </div>

          <div className="trip-stat-card">
            <div className="trip-stat-icon">◷</div>
            <div>
              <span>Upcoming Trips</span>
              <strong>{upcomingCount}</strong>
            </div>
          </div>

          <div className="trip-stat-card">
            <div className="trip-stat-icon">✓</div>
            <div>
              <span>Completed Trips</span>
              <strong>{completedCount}</strong>
            </div>
          </div>
        </div>

        <div className="mytrips-toolbar">
          <div className="mytrips-filters">
            {filters.map((filter) => (
              <button
                key={filter}
                className={activeFilter === filter ? "active" : ""}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          <div className="mytrips-search">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search destinations..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </div>

        <div className="mytrips-results-heading">
          <h3>Your journeys</h3>
          <span>{filteredTrips.length} trips found</span>
        </div>

        {loading ? (
          <div className="mytrips-empty">
            <h3>Loading your trips...</h3>
            <p>Please wait while we fetch your saved journeys.</p>
          </div>
        ) : error ? (
          <div className="mytrips-empty">
            <h3>Unable to load trips</h3>
            <p>{error}</p>
            <button className="mytrips-create-btn" onClick={loadTrips}>
              Try Again
            </button>
          </div>
        ) : filteredTrips.length > 0 ? (
          <div className="mytrips-grid">
            {filteredTrips.map((trip) => (
              <article className="mytrip-card" key={trip.id}>
                <div className="mytrip-image">
                  <img src={trip.image} alt={trip.destination} />

                  <span
                    className={`mytrip-status ${trip.status.toLowerCase()}`}
                  >
                    {trip.status}
                  </span>

                  <button
                    className="mytrip-delete"
                    onClick={() => deleteTrip(trip.id)}
                    aria-label={`Delete ${trip.destination}`}
                    title="Remove trip"
                  >
                    ×
                  </button>
                </div>

                <div className="mytrip-card-body">
                  <span className="mytrip-country">{trip.country}</span>
                  <h3>{trip.destination}</h3>
                  <p className="mytrip-description">{trip.description}</p>

                  <div className="mytrip-details">
                    <div>
                      <span className="detail-icon">▦</span>
                      <span>{formatDate(trip.date)}</span>
                    </div>

                    <div>
                      <span className="detail-icon">◷</span>
                      <span>
                        {trip.days ? `${trip.days} days` : "Days not set"}
                      </span>
                    </div>

                    <div>
                      <span className="detail-icon">♙</span>
                      <span>Travellers not set</span>
                    </div>
                  </div>

                  <div className="mytrip-card-footer">
                    <div className="mytrip-budget">
                      <span>Estimated budget</span>
                      <strong>{formatBudget(trip.budget)}</strong>
                    </div>

                    <Link to="/trip-planner" className="mytrip-view-btn">
                      View plan ↗
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="mytrips-empty">
            <div className="empty-icon">✈</div>
            <h3>No trips found</h3>
            <p>
              {search
                ? "Try another destination name."
                : "Your saved journeys will appear here."}
            </p>
            <Link to="/trip-planner" className="mytrips-create-btn">
              Plan Your First Trip
            </Link>
          </div>
        )}

        <div className="mytrips-bottom-banner">
          <div>
            <span>READY FOR YOUR NEXT ADVENTURE?</span>
            <h3>The world is bigger than your bucket list.</h3>
            <p>Discover somewhere new and start planning today.</p>
          </div>
          <Link to="/explore">
            Explore the world <span>↗</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
