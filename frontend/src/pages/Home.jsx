
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Home.css";

const destinations = [
  {
    name: "Santorini",
    country: "Greece",
    tag: "Romantic Escape",
    image:
      "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Bali",
    country: "Indonesia",
    tag: "Tropical Paradise",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Tokyo",
    country: "Japan",
    tag: "Cultural Journey",
    image:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Dubai",
    country: "UAE",
    tag: "Luxury Experience",
    image:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=85",
  },
];

const features = [
  {
    icon: "🌍",
    title: "World Explorer",
    description: "Discover amazing destinations and hidden places worldwide.",
    link: "/explore",
  },
  {
    icon: "🤖",
    title: "AI Trip Planner",
    description: "Create personalized travel itineraries with AI.",
    link: "/trip-planner",
  },
  {
    icon: "🏨",
    title: "Hotel Discovery",
    description: "Explore beautiful hotels, resorts and stays.",
    link: "/hotels",
  },
  {
    icon: "🌦️",
    title: "Weather Insights",
    description: "Check destination weather before your journey.",
    link: "/weather",
  },
  {
    icon: "💱",
    title: "Currency Converter",
    description: "Understand currencies while exploring the world.",
    link: "/currency",
  },
  {
    icon: "🎒",
    title: "Smart Packing",
    description: "Build a packing checklist for your next adventure.",
    link: "/packing",
  },
];

function Home() {
  const [destination, setDestination] = useState("");
  const [travelDate, setTravelDate] = useState("");

  useEffect(() => {
    const elements = document.querySelectorAll(".tg-reveal");

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <main className="tg-home">
      {/* HERO */}
      <section className="tg-hero">
        <div className="tg-hero-shade" />

        <div className="tg-hero-content">
          <div className="tg-eyebrow">
            <span>✦</span> YOUR PERSONAL AI TRAVEL COMPANION
          </div>

          <h1>
            The World Is Yours.
            <br />
            <span>Let's Explore It.</span>
          </h1>

          <p className="tg-hero-description">
            <strong>Your Dream Trip, Designed by Afthab.</strong>
            <br />
            Discover extraordinary destinations and create
            unforgettable journeys with AI.
          </p>

          <div className="tg-hero-actions">
            <Link to="/explore" className="tg-gold-button">
              Explore Destinations <span>↗</span>
            </Link>

            <Link to="/trip-planner" className="tg-outline-button">
              ✦ Plan with AI
            </Link>
          </div>

          <div className="tg-search-panel">
            <div className="tg-search-field">
              <label>WHERE DO YOU WANT TO GO?</label>
              <div className="tg-input-wrap">
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="Search any destination..."
                  value={destination}
                  onChange={(event) =>
                    setDestination(event.target.value)
                  }
                />
              </div>
            </div>

            <div className="tg-search-divider" />

            <div className="tg-search-field tg-date-field">
              <label>TRAVEL DATE</label>
              <div className="tg-input-wrap">
                <span>▦</span>
                <input
                  type="date"
                  value={travelDate}
                  onChange={(event) =>
                    setTravelDate(event.target.value)
                  }
                />
              </div>
            </div>

            <Link
              to="/trip-planner"
              state={{ destination, travelDate }}
              className="tg-search-button"
            >
              Plan My Trip <span>↗</span>
            </Link>
          </div>

          <div className="tg-trending">
            <span className="tg-trending-label">TRENDING:</span>
            {["Paris", "Japan", "Bali", "Dubai"].map((place) => (
              <button
                key={place}
                onClick={() => setDestination(place)}
              >
                <span>⌖</span> {place}
              </button>
            ))}
          </div>
        </div>

        <div className="tg-hero-caption">
          <span>✦ DISCOVER THE WORLD, ONE JOURNEY AT A TIME</span>
          <span>SCROLL TO EXPLORE ↓</span>
        </div>
      </section>

      {/* DESTINATIONS */}
      <section className="tg-destinations tg-section">
        <div className="tg-section-heading tg-reveal">
          <div>
            <span className="tg-section-label">✦ HANDPICKED FOR YOU</span>
            <h2>
              Discover the World's
              <br />
              <span>Most Loved Places.</span>
            </h2>
          </div>

          <Link to="/explore" className="tg-view-all">
            Explore All Places ↗
          </Link>
        </div>

        <div className="tg-destination-grid">
          {destinations.map((place, index) => (
            <Link
              to="/explore"
              key={place.name}
              className="tg-destination-card tg-reveal"
              style={{ "--card-delay": `${index * 100}ms` }}
            >
              <img
                src={place.image}
                alt={`${place.name}, ${place.country}`}
                loading="lazy"
              />

              <div className="tg-destination-overlay">
                <span className="tg-destination-tag">{place.tag}</span>
                <h3>{place.name}</h3>
                <p>⌖ {place.country}</p>
              </div>

              <span className="tg-card-arrow">↗</span>
            </Link>
          ))}
        </div>
      </section>

      {/* AI EXPERIENCE */}
      <section className="tg-ai-section">
        <div className="tg-ai-photo">
          <img
            src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=85"
            alt="Beautiful alpine lake surrounded by mountains"
            loading="lazy"
          />
          <div className="tg-photo-badge">
            <span>✦</span>
            <div>
              <strong>Travel smarter</strong>
              <small>Powered by AI</small>
            </div>
          </div>
        </div>

        <div className="tg-ai-content tg-reveal">
          <span className="tg-section-label">✦ MEET YOUR AI TRAVEL PARTNER</span>
          <h2>
            Your journey.
            <br />
            <span>Our intelligence.</span>
          </h2>

          <p>
            Tell TripGenie AI about your destination, budget,
            interests and travel style. Get a personalized
            itinerary designed around your dream journey.
          </p>

          <div className="tg-ai-points">
            <div>✓ Personalized day-by-day itineraries</div>
            <div>✓ Smart budget planning</div>
            <div>✓ Destination recommendations</div>
            <div>✓ Weather-based travel suggestions</div>
          </div>

          <Link to="/trip-planner" className="tg-gold-button">
            Create My AI Trip ↗
          </Link>
        </div>
      </section>

      {/* FEATURES */}
      <section className="tg-features tg-section">
        <div className="tg-center-heading tg-reveal">
          <span className="tg-section-label">✦ THE TRIPGENIE EXPERIENCE</span>
          <h2>
            Everything you need.
            <br />
            <span>All in one place.</span>
          </h2>
          <p>Your complete travel companion, from discovery to planning.</p>
        </div>

        <div className="tg-feature-grid">
          {features.map((feature, index) => (
            <Link
              to={feature.link}
              className="tg-feature-card tg-reveal"
              key={feature.title}
              style={{ "--card-delay": `${index * 80}ms` }}
            >
              <div className="tg-feature-icon">{feature.icon}</div>
              <span className="tg-feature-number">
                0{index + 1}
              </span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
              <span className="tg-feature-link">Discover more ↗</span>
            </Link>
          ))}
        </div>
      </section>

      {/* FINAL CALL TO ACTION */}
      <section className="tg-final-cta">
        <div className="tg-cta-content tg-reveal">
          <span className="tg-section-label">✦ YOUR NEXT ADVENTURE STARTS HERE</span>
          <h2>
            Dream it. Plan it.
            <br />
            <span>Explore it.</span>
          </h2>
          <p>Let TripGenie AI turn your travel dreams into a journey.</p>
          <Link to="/trip-planner" className="tg-gold-button">
            Start Planning Now ↗
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="tg-footer">
        <div className="tg-footer-main">
          <div>
            <h3>TripGenie <span>AI. ✦</span></h3>
            <p>Your Dream Trip, Designed by Afthab.</p>
          </div>

          <div className="tg-footer-links">
            <Link to="/">Home</Link>
            <Link to="/explore">Explore</Link>
            <Link to="/about">About</Link>
            <Link to="/contact">Contact</Link>
            <Link to="/login">Login</Link>
          </div>
        </div>

        <div className="tg-footer-bottom">
          <span>© 2026 TripGenie AI. All rights reserved.</span>
          <span>Made for curious travellers. ✦</span>
        </div>
      </footer>
    </main>
  );
}

export default Home;
