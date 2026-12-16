
import React from "react";
import "./About.css";

const features = [
  {
    icon: "🌍",
    title: "Explore Worldwide",
    description:
      "Discover beautiful destinations, famous landmarks and hidden gems around the world.",
  },
  {
    icon: "🤖",
    title: "AI Trip Planner",
    description:
      "Create personalized travel itineraries based on your interests, budget and travel style.",
  },
  {
    icon: "💰",
    title: "Smart Budget Planner",
    description:
      "Estimate your travel expenses and organize your trip within your budget.",
  },
  {
    icon: "🏨",
    title: "Hotel Discovery",
    description:
      "Explore accommodation options and find useful information for your stay.",
  },
  {
    icon: "🌦️",
    title: "Weather Insights",
    description:
      "Understand destination weather conditions and choose a suitable travel time.",
  },
  {
    icon: "🎒",
    title: "Smart Packing",
    description:
      "Prepare a useful packing checklist based on your destination and trip duration.",
  },
];

function About() {
  return (
    <main className="about-page">
      <section className="about-hero">
        <div className="about-hero-content">
          <span className="about-label">ABOUT TRIPGENIE AI</span>

          <h1>
            Travel Smarter.
            <br />
            <span>Explore Further.</span>
          </h1>

          <p>
            Your personal AI travel companion to discover destinations,
            plan unforgettable journeys and make every trip easier.
          </p>

          <a href="/explore" className="about-cta">
            Start Exploring <span>↗</span>
          </a>
        </div>

        <div className="about-hero-visual">
          <div className="about-globe">🌎</div>
          <div className="about-floating-card">
            <span>✈️</span>
            <div>
              <strong>Your next adventure</strong>
              <small>Starts with TripGenie AI</small>
            </div>
          </div>
        </div>
      </section>

      <section className="about-intro">
        <span className="about-label">OUR PURPOSE</span>
        <h2>
          Your Dream Trip,
          <br />
          <span>Designed by Afthab.</span>
        </h2>
        <p>
          TripGenie AI is an all-in-one travel discovery and planning
          platform designed to make travel planning simpler, smarter
          and more enjoyable. From discovering destinations to organizing
          your itinerary, we bring useful travel tools together in one place.
        </p>
      </section>

      <section className="about-features">
        <div className="about-section-heading">
          <span className="about-label">WHAT WE OFFER</span>
          <h2>Everything you need for your journey.</h2>
          <p>Explore the tools that make travel planning easier.</p>
        </div>

        <div className="about-feature-grid">
          {features.map((feature, index) => (
            <article className="about-feature-card" key={feature.title}>
              <div className="about-feature-icon">{feature.icon}</div>
              <span className="about-feature-number">
                0{index + 1}
              </span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="about-bottom">
        <span className="about-label">LET THE JOURNEY BEGIN</span>
        <h2>The world is waiting for you.</h2>
        <p>Discover new places. Create new memories.</p>
        <a href="/explore" className="about-cta">
          Explore Destinations ↗
        </a>
      </section>
    </main>
  );
}

export default About;
