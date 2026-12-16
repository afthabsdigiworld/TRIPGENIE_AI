
import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import "./Navbar.css";

const menuItems = [
  { name: "Home", path: "/" },
  { name: "Explore Destinations", path: "/explore" },
  { name: "AI Trip Planner", path: "/trip-planner" },
  { name: "Hotels", path: "/hotels" },
  { name: "Weather", path: "/weather" },
  { name: "Currency Converter", path: "/currency" },
  { name: "My Trips", path: "/my-trips" },
  { name: "Wishlist", path: "/wishlist" },
  { name: "Packing Assistant", path: "/packing" },
  { name: "Dashboard", path: "/dashboard" },
  { name: "About Us", path: "/about" },
  { name: "Contact Us", path: "/contact" },
];

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <header className="premium-navbar">
        <button
          className={`menu-toggle ${menuOpen ? "active" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <Link to="/" className="brand-logo">
          TripGenie <span>AI.</span>
          <small>✦</small>
        </Link>

        <nav className="premium-nav-links">
          <Link to="/">Home</Link>
          <Link to="/explore">Explore</Link>
          <Link to="/trip-planner">AI Planner</Link>
          <Link to="/hotels">Hotels</Link>
          <Link to="/weather">Weather</Link>
          <Link to="/currency">Currency</Link>
          <Link to="/travel-budget">Travel Budget</Link>

        </nav>

        <div className="premium-nav-actions">
          <Link to="/login" className="nav-login">
            Login
          </Link>
          <Link to="/register" className="nav-register">
            Get Started ↗
          </Link>
        </div>
      </header>

      <div
        className={`menu-overlay ${menuOpen ? "show" : ""}`}
        onClick={() => setMenuOpen(false)}
      />

      <aside className={`side-menu ${menuOpen ? "open" : ""}`}>
        <div className="side-menu-header">
          <div>
            <span className="side-menu-label">YOUR TRAVEL SPACE</span>
            <h2>Explore <span>TripGenie.</span></h2>
          </div>

          <button
            className="menu-close"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <div className="side-menu-links">
          {menuItems.map((item, index) => (
            <Link
              to={item.path}
              key={item.path}
              className={
                location.pathname === item.path ? "selected" : ""
              }
              style={{ "--item-index": index }}
            >
              <span className="menu-item-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{item.name}</span>
              <span className="menu-arrow">↗</span>
            </Link>
          ))}
        </div>

        <div className="side-menu-footer">
          <p>Your Dream Trip, Designed by Afthab.</p>
          <span>✦ YOUR PERSONAL AI TRAVEL COMPANION</span>
        </div>
      </aside>
    </>
  );
}

export default Navbar;
