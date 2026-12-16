
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./TripPlanner.css";

const interests = [
  "Adventure", "Nature", "Beaches", "Culture",
  "Shopping", "Food", "History", "Photography"
];

function TripPlanner() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    destination: "",
    startDate: "",
    days: "5",
    travelers: "2",
    budget: "Medium",
    style: "Relaxing",
    interests: []
  });

  const [itinerary, setItinerary] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const [error, setError] = useState("");
  const [debugMessage, setDebugMessage] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  const getAccessToken = () =>
    localStorage.getItem("access") ||
    sessionStorage.getItem("access");

  const update = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const toggleInterest = (item) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(item)
        ? prev.interests.filter((x) => x !== item)
        : [...prev.interests, item]
    }));
  };

  // GENERATE AI TRAVEL PLAN
  const generatePlan = async (e) => {
    e.preventDefault();

    setError("");
    setSaveMessage("");
    setDebugMessage("Checking connection...");
    setItinerary(null);
    setIsSaved(false);

    if (!form.destination.trim()) {
      setError("Please enter your destination.");
      return;
    }

    if (!form.startDate) {
      setError("Please select your departure date.");
      return;
    }

    const accessToken = getAccessToken();

    if (!accessToken) {
      setError("Please login before generating your travel plan.");
      return;
    }

    setIsGenerating(true);
    setDebugMessage("Connecting to TripGenie AI server...");

    try {
      const response = await api.post(
        "trips/generate/",
        {
          ...form,
          destination: form.destination.trim()
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          },
          timeout: 180000
        }
      );

      if (!response.data?.itinerary) {
        throw new Error(
          "Server responded, but no itinerary was received."
        );
      }

      setItinerary(response.data.itinerary);
      setDebugMessage("Your AI travel guide was generated successfully!");

      setTimeout(() => {
        document.getElementById("trip-result")?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }, 300);

    } catch (err) {
      console.error("TripGenie AI Error:", err);

      if (err.response) {
        const status = err.response.status;
        const serverError = err.response.data?.error;

        setDebugMessage(`Server response: HTTP ${status}`);

        if (status === 401) {
          setError("Your login session expired. Please login again.");
        } else if (status === 404) {
          setError("AI API route not found. Check trips/urls.py and config/urls.py.");
        } else if (status === 502) {
          setError(
            serverError ||
            "AI generation failed. Check the Django Terminal for the actual error."
          );
        } else {
          setError(
            serverError ||
            `Server error (${status}). Please check Django Terminal.`
          );
        }
      } else if (err.code === "ECONNABORTED") {
        setDebugMessage("The request timed out.");
        setError("AI is taking too long. Please try again.");
      } else if (err.code === "ERR_NETWORK") {
        setDebugMessage("Could not connect to Django server.");
        setError("Backend connection failed. Make sure Django is running on port 8000.");
      } else {
        setDebugMessage("Request failed before receiving a server response.");
        setError(err.message || "Unable to generate your trip plan.");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  // SAVE TRIP ONLY WHEN USER CLICKS THE SAVE BUTTON
  const saveTrip = async () => {
    if (!itinerary || isSaving || isSaved) return;

    const accessToken = getAccessToken();

    if (!accessToken) {
      setSaveMessage("Please login again to save your trip.");
      return;
    }

    setIsSaving(true);
    setSaveMessage("");

    try {
      const start = new Date(`${form.startDate}T00:00:00`);
      const end = new Date(start);

      end.setDate(end.getDate() + Number(form.days) - 1);

      const endDate = [
        end.getFullYear(),
        String(end.getMonth() + 1).padStart(2, "0"),
        String(end.getDate()).padStart(2, "0")
      ].join("-");

      const payload = {
        place: itinerary.destination || form.destination.trim(),
        start_date: form.startDate,
        end_date: endDate,
        budget: null,
        notes: JSON.stringify({
          travelers: form.travelers,
          budget_type: form.budget,
          travel_style: form.style,
          interests: form.interests,
          itinerary: itinerary
        }),
        status: "Planning"
      };

      await api.post("trips/", payload, {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      });

      setIsSaved(true);
      setSaveMessage("Your trip has been saved successfully!");

    } catch (err) {
      console.error("Save Trip Error:", err);

      if (err.response?.status === 401) {
        setSaveMessage("Your login session expired. Please login again.");
      } else {
        setSaveMessage(
          err.response?.data?.detail ||
          err.response?.data?.error ||
          "Unable to save your trip. Please try again."
        );
      }
    } finally {
      setIsSaving(false);
    }
  };

  const renderList = (items) => {
    if (!Array.isArray(items) || !items.length) {
      return <p>Information not available.</p>;
    }

    return (
      <ul className="tp-ai-list">
        {items.map((item, index) => (
          <li key={index}>
            {typeof item === "string" ? item : JSON.stringify(item)}
          </li>
        ))}
      </ul>
    );
  };

  const renderActivity = (activity) => {
    if (!activity) return <p>Details not available.</p>;

    if (typeof activity === "string") {
      return <p>{activity}</p>;
    }

    return (
      <>
        <h4>{activity.activity || "Suggested activity"}</h4>
        <p>{activity.description || ""}</p>
        {activity.duration && <small>⏱ {activity.duration}</small>}
      </>
    );
  };

  return (
    <main className="tp-page">

      <section className="tp-hero">
        <div className="tp-hero-overlay" />

        <div className="tp-hero-content">
          <span className="tp-eyebrow">
            ✦ YOUR PERSONAL AI TRAVEL COMPANION
          </span>

          <h1>
            Every Journey Begins<br />
            With <span>a Dream.</span>
          </h1>

          <p>
            Tell us what you love. We'll help you shape a journey
            filled with unforgettable experiences.
          </p>

          <a href="#planner-form" className="tp-hero-btn">
            Plan My Journey <span>↗</span>
          </a>
        </div>

        <div className="tp-hero-note">
          <span>✦</span> Discover. Experience. Remember.
        </div>
      </section>

      <section className="tp-intro">
        <span className="tp-section-tag">THE ART OF TRAVEL</span>
        <h2>Your next adventure, <span>your way.</span></h2>
        <p>
          Create a travel plan that matches your personality,
          interests and budget.
        </p>
      </section>

      <section className="tp-planner-section" id="planner-form">

        <div className="tp-form-card">

          <div className="tp-form-heading">
            <div>
              <span className="tp-section-tag">LET'S GET STARTED</span>
              <h2>Design your journey</h2>
              <p>Share a few details to shape your perfect getaway.</p>
            </div>

            <div className="tp-form-icon">✈</div>
          </div>

          <form onSubmit={generatePlan}>

            <div className="tp-field">
              <label>WHERE DO YOU WANT TO GO?</label>

              <div className="tp-input-wrap">
                <span>⌖</span>

                <input
                  name="destination"
                  value={form.destination}
                  onChange={update}
                  placeholder="Enter a city or destination..."
                  required
                />
              </div>
            </div>

            <div className="tp-form-grid">

              <div className="tp-field">
                <label>DEPARTURE DATE</label>

                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={update}
                  min={new Date().toISOString().split("T")[0]}
                  required
                />
              </div>

              <div className="tp-field">
                <label>TRIP DURATION</label>

                <select name="days" value={form.days} onChange={update}>
                  <option value="2">2 Days</option>
                  <option value="3">3 Days</option>
                  <option value="5">5 Days</option>
                  <option value="7">7 Days</option>
                  <option value="10">10 Days</option>
                  <option value="14">14 Days</option>
                  <option value="21">21 Days</option>
                </select>
              </div>

              <div className="tp-field">
                <label>TRAVELLERS</label>

                <select name="travelers" value={form.travelers} onChange={update}>
                  <option value="1">1 Traveller</option>
                  <option value="2">2 Travellers</option>
                  <option value="3">3 Travellers</option>
                  <option value="4">4 Travellers</option>
                  <option value="5">5 Travellers</option>
                  <option value="6">6+ Travellers</option>
                </select>
              </div>

              <div className="tp-field">
                <label>YOUR BUDGET</label>

                <select name="budget" value={form.budget} onChange={update}>
                  <option value="Budget">Budget Friendly</option>
                  <option value="Medium">Moderate</option>
                  <option value="Luxury">Luxury</option>
                </select>
              </div>

            </div>

            <div className="tp-field">
              <label>WHAT'S YOUR TRAVEL STYLE?</label>

              <div className="tp-style-grid">
                {[
                  ["Relaxing", "☀", "Relax & unwind"],
                  ["Adventure", "⛰", "Adventure"],
                  ["Romantic", "♡", "Romantic escape"],
                  ["Family", "⌂", "Family holiday"]
                ].map(([value, icon, label]) => (
                  <button
                    type="button"
                    key={value}
                    className={`tp-style-option ${form.style === value ? "active" : ""}`}
                    onClick={() =>
                      setForm((prev) => ({ ...prev, style: value }))
                    }
                  >
                    <span>{icon}</span>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="tp-field">
              <label>WHAT DO YOU LOVE EXPLORING?</label>

              <div className="tp-interest-grid">
                {interests.map((item) => (
                  <button
                    type="button"
                    key={item}
                    className={`tp-interest ${form.interests.includes(item) ? "active" : ""}`}
                    onClick={() => toggleInterest(item)}
                  >
                    {form.interests.includes(item) ? "✓ " : "+ "}
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="tp-ai-error" role="alert">
                ⚠ {error}

                {error.toLowerCase().includes("login") && (
                  <button
                    type="button"
                    onClick={() => navigate("/login")}
                  >
                    Go to Login
                  </button>
                )}
              </div>
            )}

            {debugMessage && (
              <p style={{
                marginTop: "12px",
                color: "#9b7b42",
                fontSize: "13px"
              }}>
                {debugMessage}
              </p>
            )}

            <button
              className="tp-submit"
              type="submit"
              disabled={isGenerating}
            >
              {isGenerating ? (
                <>
                  <span className="tp-spinner" />
                  Creating your travel guide...
                </>
              ) : (
                <>
                  <span>✦</span> Generate My Trip Plan <span>↗</span>
                </>
              )}
            </button>

            <p className="tp-form-footnote">
              Crafted around your travel dreams · No flight booking
            </p>

          </form>
        </div>

        <aside className="tp-side">

          <div className="tp-side-image">
            <img
              src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=900&q=85"
              alt="Beautiful mountain lake travel destination"
            />

            <div className="tp-image-caption">
              <span>FIND YOUR NEXT ESCAPE</span>
              <h3>The world is<br />waiting for you.</h3>
            </div>
          </div>

          <div className="tp-tip-card">
            <span className="tp-tip-icon">✧</span>
            <h3>A little travel inspiration</h3>
            <p>
              The best journeys aren't just about places.
              They're about the memories you create along the way.
            </p>
          </div>

          <div className="tp-mini-stats">
            <div><strong>01</strong><span>Choose destination</span></div>
            <div><strong>02</strong><span>Set your preferences</span></div>
            <div><strong>03</strong><span>Explore your journey</span></div>
          </div>

        </aside>
      </section>

      {isGenerating && (
        <section className="tp-generating">
          <div className="tp-generating-icon">✦</div>
          <h2>Designing your journey...</h2>
          <p>Our AI travel companion is preparing your personalised guide.</p>
          <div className="tp-loading-line"><span /></div>
          <small>Please wait. Do not close this page.</small>
        </section>
      )}

      {itinerary && (
        <section className="tp-result" id="trip-result">

          <div className="tp-ai-result-header">
            <span className="tp-section-tag">
              ✦ YOUR AI-GENERATED TRAVEL GUIDE
            </span>

            <h2>
              {itinerary.title ||
                `Your journey to ${itinerary.destination}`}
            </h2>

            <p>{itinerary.introduction}</p>

            <div className="tp-ai-meta">
              <span>📍 {itinerary.destination || form.destination}</span>
              <span>📅 {form.days} Days</span>
              <span>👥 {form.travelers} Travellers</span>

              {itinerary.local_currency && (
                <span>💰 {itinerary.local_currency}</span>
              )}
            </div>
          </div>

          {itinerary.best_time_to_visit && (
            <div className="tp-ai-info-card">
              <h3>🌤 Best Time to Visit</h3>
              <p>{itinerary.best_time_to_visit}</p>
            </div>
          )}

          <div className="tp-ai-section">
            <span className="tp-section-tag">YOUR JOURNEY, DAY BY DAY</span>
            <h2>Explore your itinerary</h2>

            {Array.isArray(itinerary.daily_itinerary) &&
              itinerary.daily_itinerary.map((day, index) => (
                <article className="tp-day-card" key={day.day || index}>

                  <div className="tp-day-heading">
                    <span>DAY {day.day || index + 1}</span>
                    <h3>{day.theme || "Explore the destination"}</h3>
                  </div>

                  <div className="tp-day-timeline">

                    <div className="tp-time-block">
                      <span className="tp-time-icon">🌅</span>
                      <div>
                        <small>MORNING</small>
                        {renderActivity(day.morning)}
                      </div>
                    </div>

                    <div className="tp-time-block">
                      <span className="tp-time-icon">☀️</span>
                      <div>
                        <small>AFTERNOON</small>
                        {renderActivity(day.afternoon)}
                      </div>
                    </div>

                    <div className="tp-time-block">
                      <span className="tp-time-icon">🌙</span>
                      <div>
                        <small>EVENING</small>
                        {renderActivity(day.evening)}
                      </div>
                    </div>

                  </div>

                  {day.food_recommendations?.length > 0 && (
                    <div className="tp-day-extra">
                      <strong>🍽 Food recommendations</strong>
                      {renderList(day.food_recommendations)}
                    </div>
                  )}

                  {day.transport && (
                    <div className="tp-day-extra">
                      <strong>🚕 Local transport</strong>
                      <p>{day.transport}</p>
                    </div>
                  )}

                  {day.estimated_daily_cost && (
                    <div className="tp-day-cost">
                      Estimated daily cost: {day.estimated_daily_cost}
                    </div>
                  )}

                </article>
              ))}
          </div>

          {itinerary.attractions?.length > 0 && (
            <div className="tp-ai-section">
              <span className="tp-section-tag">MUST-SEE PLACES</span>
              <h2>Top attractions</h2>

              <div className="tp-ai-card-grid">
                {itinerary.attractions.map((place, index) => (
                  <article className="tp-ai-card" key={index}>
                    <span>📍 {place.category || "Attraction"}</span>
                    <h3>{place.name}</h3>
                    <p>{place.description}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {itinerary.hotel_areas?.length > 0 && (
            <div className="tp-ai-section">
              <span className="tp-section-tag">WHERE TO STAY</span>
              <h2>Accommodation guide</h2>

              <div className="tp-ai-card-grid">
                {itinerary.hotel_areas.map((hotel, index) => (
                  <article className="tp-ai-card" key={index}>
                    <h3>🏨 {hotel.area}</h3>
                    <p>{hotel.reason}</p>
                    <strong>Hotel examples</strong>
                    {renderList(hotel.hotel_examples)}
                  </article>
                ))}
              </div>

              <p className="tp-ai-disclaimer">
                Hotel examples are suggestions, not live availability or confirmed prices.
              </p>
            </div>
          )}

          {itinerary.food_guide?.length > 0 && (
            <div className="tp-ai-section">
              <span className="tp-section-tag">TASTE THE DESTINATION</span>
              <h2>Local food guide</h2>

              <div className="tp-ai-card-grid">
                {itinerary.food_guide.map((food, index) => (
                  <article className="tp-ai-card" key={index}>
                    <h3>🍴 {food.food}</h3>
                    <p>{food.description}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {itinerary.budget_breakdown && (
            <div className="tp-ai-section">
              <span className="tp-section-tag">PLAN YOUR SPENDING</span>
              <h2>Estimated trip budget</h2>

              <div className="tp-budget-grid">
                {Object.entries(itinerary.budget_breakdown).map(([key, value]) => (
                  <div className="tp-budget-item" key={key}>
                    <small>{key.replaceAll("_", " ")}</small>
                    <strong>{String(value)}</strong>
                  </div>
                ))}
              </div>

              <p className="tp-ai-disclaimer">
                These are AI-generated estimates, not live prices.
                Actual costs can vary.
              </p>
            </div>
          )}

          {itinerary.transport_guide?.length > 0 && (
            <div className="tp-ai-section">
              <span className="tp-section-tag">GETTING AROUND</span>
              <h2>Transport guide</h2>
              {renderList(itinerary.transport_guide)}
            </div>
          )}

          {itinerary.travel_tips?.length > 0 && (
            <div className="tp-ai-section">
              <span className="tp-section-tag">TRAVEL SMART</span>
              <h2>Useful travel tips</h2>
              {renderList(itinerary.travel_tips)}
            </div>
          )}

          {itinerary.packing_suggestions?.length > 0 && (
            <div className="tp-ai-section">
              <span className="tp-section-tag">BE READY FOR THE JOURNEY</span>
              <h2>Packing suggestions</h2>
              {renderList(itinerary.packing_suggestions)}
            </div>
          )}

          {itinerary.important_note && (
            <div className="tp-ai-info-card">
              <h3>ℹ️ Important note</h3>
              <p>{itinerary.important_note}</p>
            </div>
          )}

          {/* SAVE TO MY TRIPS */}
          <div className="tp-save-section">
            <button
              type="button"
              className="tp-submit"
              onClick={saveTrip}
              disabled={isSaving || isSaved}
            >
              {isSaving
                ? "Saving your trip..."
                : isSaved
                ? "✓ Already Saved"
                : "♡ Save to My Trips"}
            </button>

            {saveMessage && (
              <p
                role="status"
                style={{
                  textAlign: "center",
                  marginTop: "14px",
                  color: isSaved ? "#238636" : "#b7791f",
                  fontWeight: "600"
                }}
              >
                {saveMessage}
              </p>
            )}
          </div>

          <p className="tp-ai-disclaimer">
            TripGenie AI suggestions should be verified before travel.
            Check official sources for current prices, opening hours
            and availability.
          </p>

        </section>
      )}

    </main>
  );
}

export default TripPlanner;
