
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Dashboard.css";

export default function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const accessToken =
    localStorage.getItem("access") ||
    sessionStorage.getItem("access");

  useEffect(() => {
    const fetchProfile = async () => {
      if (!accessToken) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        const response = await api.get("accounts/profile/", {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        setUser(response.data);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("access");
          localStorage.removeItem("refresh");
          sessionStorage.removeItem("access");
          sessionStorage.removeItem("refresh");

          navigate("/login", { replace: true });
        } else {
          setError("Unable to load your profile. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [accessToken, navigate]);

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    sessionStorage.removeItem("access");
    sessionStorage.removeItem("refresh");

    navigate("/login", { replace: true });
  };

  if (loading) {
    return (
      <main className="tg-dashboard">
        <div className="tg-dashboard-empty">
          <span>🌍</span>
          <h3>Preparing your travel space...</h3>
          <p>Loading your TripGenie AI profile.</p>
        </div>
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="tg-dashboard">
        <div className="tg-dashboard-empty">
          <span>⚠️</span>
          <h3>Something went wrong</h3>
          <p>{error || "Profile not available."}</p>
          <button onClick={handleLogout}>Back to Login</button>
        </div>
      </main>
    );
  }

  const userName =
    [user.first_name, user.last_name].filter(Boolean).join(" ") ||
    user.username;

  return (
    <main className="tg-dashboard">
      <section className="tg-dashboard-hero">
        <div className="tg-dashboard-hero-content">
          <span className="tg-dashboard-eyebrow">
            YOUR TRAVEL SPACE
          </span>

          <h1>
            Hello, <span>{userName}!</span>
            <br />
            Ready for your next adventure?
          </h1>

          <p>
            Your journeys, favourite destinations and travel plans —
            everything in one place.
          </p>

          <Link to="/explore" className="tg-dashboard-explore-btn">
            Explore Destinations <span>→</span>
          </Link>
        </div>

        <div className="tg-dashboard-globe">
          <div className="tg-globe-ring ring-a"></div>
          <div className="tg-globe-ring ring-b"></div>
          <div className="tg-globe-center">🌍</div>
          <span className="tg-globe-star star-a">✦</span>
          <span className="tg-globe-star star-b">✧</span>
        </div>
      </section>

      <section className="tg-dashboard-content">
        <div className="tg-dashboard-welcome-row">
          <div>
            <span className="tg-dashboard-label">OVERVIEW</span>
            <h2>Your Dashboard</h2>
            <p>Keep your travel dreams organised.</p>
          </div>

          <div className="tg-dashboard-profile">
            <div className="tg-profile-avatar">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{userName}</strong>
              <small>{user.email}</small>
            </div>
            <button
              type="button"
              title="Logout"
              onClick={handleLogout}
            >
              ↗
            </button>
          </div>
        </div>

        <div className="tg-dashboard-stats">
          <article className="tg-stat-card">
            <div className="tg-stat-icon">🧳</div>
            <div>
              <span>Planned Trips</span>
              <strong>0</strong>
              <small>Connect your trip plans</small>
            </div>
          </article>

          <article className="tg-stat-card">
            <div className="tg-stat-icon">❤️</div>
            <div>
              <span>Wishlist Places</span>
              <strong>0</strong>
              <small>Connect your wishlist</small>
            </div>
          </article>

          <article className="tg-stat-card">
            <div className="tg-stat-icon">🌍</div>
            <div>
              <span>Travel Collections</span>
              <strong>0</strong>
              <small>Your saved destinations</small>
            </div>
          </article>

          <article className="tg-stat-card">
            <div className="tg-stat-icon">✨</div>
            <div>
              <span>Travel Inspiration</span>
              <strong>∞</strong>
              <small>Discover new places</small>
            </div>
          </article>
        </div>

        <div className="tg-dashboard-section-heading">
          <div>
            <span className="tg-dashboard-label">QUICK ACCESS</span>
            <h2>Plan your journey</h2>
          </div>
        </div>

        <div className="tg-dashboard-quick-grid">
          <Link to="/explore" className="tg-quick-card">
            <span>🌎</span>
            <div>
              <strong>Explore Places</strong>
              <small>Discover destinations worldwide</small>
            </div>
            <b>→</b>
          </Link>

          <Link to="/trip-planner" className="tg-quick-card">
            <span>🗺️</span>
            <div>
              <strong>Trip Planner</strong>
              <small>Create your travel itinerary</small>
            </div>
            <b>→</b>
          </Link>

          <Link to="/hotels" className="tg-quick-card">
            <span>🏨</span>
            <div>
              <strong>Find Hotels</strong>
              <small>Discover accommodation</small>
            </div>
            <b>→</b>
          </Link>

          <Link to="/travel-budget" className="tg-quick-card">
            <span>💰</span>
            <div>
              <strong>Travel Budget</strong>
              <small>Estimate your travel expenses</small>
            </div>
            <b>→</b>
          </Link>

          <Link to="/packing-checklist" className="tg-quick-card">
            <span>🎒</span>
            <div>
              <strong>Packing Checklist</strong>
              <small>Prepare your travel essentials</small>
            </div>
            <b>→</b>
          </Link>

          <Link to="/weather" className="tg-quick-card">
            <span>☀️</span>
            <div>
              <strong>Travel Weather</strong>
              <small>Check destination weather</small>
            </div>
            <b>→</b>
          </Link>
        </div>

        <div className="tg-dashboard-trips-heading">
          <div>
            <span className="tg-dashboard-label">YOUR COLLECTION</span>
            <h2>Saved destinations</h2>
          </div>
          <Link to="/my-trips">View My Trips →</Link>
        </div>

        <div className="tg-dashboard-empty">
          <span>🧭</span>
          <h3>Your travel collection is ready!</h3>
          <p>
            Your saved destinations will appear here once My Trips
            and Wishlist are connected to your account.
          </p>
          <Link to="/explore">Explore Now →</Link>
        </div>

        <section className="tg-dashboard-bottom-banner">
          <div>
            <span>YOUR NEXT STORY STARTS HERE</span>
            <h2>The world is bigger than your plans.</h2>
            <p>Discover somewhere wonderful today.</p>
          </div>
          <Link to="/explore">Start Exploring →</Link>
        </section>
      </section>
    </main>
  );
}
