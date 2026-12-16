
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import "./Wishlist.css";

const initialPlaces = [
  {
    id: 1,
    name: "Santorini",
    country: "Greece",
    category: "Beach",
    image:
      "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=900&auto=format&fit=crop",
    description: "Whitewashed houses, blue domes and breathtaking sunsets.",
    rating: "4.9",
  },
  {
    id: 2,
    name: "Swiss Alps",
    country: "Switzerland",
    category: "Nature",
    image:
      "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=900&auto=format&fit=crop",
    description: "Snowy peaks, scenic villages and stunning mountain views.",
    rating: "4.9",
  },
  {
    id: 3,
    name: "Kyoto",
    country: "Japan",
    category: "Culture",
    image:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=900&auto=format&fit=crop",
    description: "Traditional temples, peaceful gardens and Japanese culture.",
    rating: "4.8",
  },
  {
    id: 4,
    name: "Bali",
    country: "Indonesia",
    category: "Beach",
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900&auto=format&fit=crop",
    description: "Tropical beaches, waterfalls and beautiful island life.",
    rating: "4.9",
  },
  {
    id: 5,
    name: "Dubai",
    country: "United Arab Emirates",
    category: "City",
    image:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900&auto=format&fit=crop",
    description: "Iconic architecture, luxury experiences and desert adventures.",
    rating: "4.8",
  },
  {
    id: 6,
    name: "Maldives",
    country: "Maldives",
    category: "Beach",
    image:
      "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=900&auto=format&fit=crop",
    description: "Crystal-clear water, island resorts and peaceful beaches.",
    rating: "5.0",
  },
];

const categories = ["All", "Beach", "Nature", "Culture", "City"];

export default function Wishlist() {
  const [places, setPlaces] = useState(initialPlaces);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filteredPlaces = useMemo(() => {
    return places.filter((place) => {
      const matchesCategory =
        activeCategory === "All" || place.category === activeCategory;

      const matchesSearch = `${place.name} ${place.country}`
        .toLowerCase()
        .includes(search.trim().toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [places, activeCategory, search]);

  const removePlace = (id) => {
    setPlaces((current) => current.filter((place) => place.id !== id));
  };

  return (
    <main className="wishlist-page">
      <section className="wishlist-hero">
        <div className="wishlist-hero-text">
          <span className="wishlist-eyebrow">
            <span></span> YOUR PERSONAL COLLECTION
          </span>

          <h1>
            Places you love.
            <br />
            <em>Dreams to explore.</em>
          </h1>

          <p>
            Keep your favourite destinations close. Every great adventure
            begins with a place you've always wanted to visit.
          </p>

          <Link to="/explore" className="wishlist-explore-btn">
            Discover destinations <span>↗</span>
          </Link>
        </div>

        <div className="wishlist-hero-photo">
          <img
            src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1100&auto=format&fit=crop"
            alt="Beautiful lake surrounded by mountains"
          />
          <div className="wishlist-hero-overlay"></div>
          <div className="wishlist-photo-caption">
            <span>COLLECT MOMENTS</span>
            <strong>Not just destinations.</strong>
          </div>
        </div>
      </section>

      <section className="wishlist-content">
        <div className="wishlist-heading">
          <div>
            <span className="wishlist-section-label">SAVED FOR LATER</span>
            <h2>My Wishlist <span>♡</span></h2>
            <p>Your collection of places worth discovering.</p>
          </div>

          <div className="wishlist-total">
            <strong>{places.length.toString().padStart(2, "0")}</strong>
            <span>Saved places</span>
          </div>
        </div>

        <div className="wishlist-controls">
          <div className="wishlist-categories">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={activeCategory === category ? "active" : ""}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="wishlist-search">
            <span>⌕</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Find a destination..."
            />
          </div>
        </div>

        <div className="wishlist-results">
          <h3>Beautiful places, saved by you</h3>
          <span>{filteredPlaces.length} destinations</span>
        </div>

        {filteredPlaces.length > 0 ? (
          <div className="wishlist-grid">
            {filteredPlaces.map((place) => (
              <article className="wishlist-card" key={place.id}>
                <div className="wishlist-card-image">
                  <img src={place.image} alt={place.name} />

                  <span className="wishlist-category-tag">
                    {place.category}
                  </span>

                  <button
                    className="wishlist-heart"
                    onClick={() => removePlace(place.id)}
                    title="Remove from wishlist"
                    aria-label={`Remove ${place.name} from wishlist`}
                  >
                    ♥
                  </button>

                  <div className="wishlist-image-bottom">
                    <span>★ {place.rating}</span>
                    <span>{place.country}</span>
                  </div>
                </div>

                <div className="wishlist-card-body">
                  <h3>{place.name}</h3>
                  <p>{place.description}</p>

                  <div className="wishlist-card-footer">
                    <span>♡ Saved destination</span>
                    <Link
                      to={`/explore?search=${encodeURIComponent(place.name)}`}
                    >
                      Explore <span>↗</span>
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="wishlist-empty">
            <div>♡</div>
            <h3>No destinations found</h3>
            <p>
              {search
                ? "Try a different destination name."
                : "Explore the world and discover places to add to your collection."}
            </p>
            <Link to="/explore" className="wishlist-explore-btn">
              Explore the world ↗
            </Link>
          </div>
        )}

        <div className="wishlist-footer-banner">
          <div>
            <span>YOUR NEXT CHAPTER</span>
            <h3>Turn your saved dreams into real journeys.</h3>
            <p>Choose a destination and start planning your next trip.</p>
          </div>
          <Link to="/trip-planner">Start planning ↗</Link>
        </div>
      </section>
    </main>
  );
}
