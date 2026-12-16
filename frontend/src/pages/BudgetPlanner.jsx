
import React, { useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "./BudgetPlanner.css";

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

function BudgetPlanner() {
  const [form, setForm] = useState({
    destination: "",
    travelDate: "",
    days: 5,
    travelers: 2,
    budget: 80000,
    style: "Moderate",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (e) => {
    const { name, value } = e.target;
    setForm((old) => ({ ...old, [name]: value }));
  };

  const generatePlan = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const token =
        localStorage.getItem("access") ||
        localStorage.getItem("accessToken") ||
        sessionStorage.getItem("access") ||
        sessionStorage.getItem("accessToken");

      if (!token) {
        throw new Error("Please login first to generate your AI budget plan.");
      }

      const response = await api.post(
        "trips/budget/",
        {
          destination: form.destination.trim(),
          travelDate: form.travelDate,
          days: Number(form.days),
          travelers: Number(form.travelers),
          budget: Number(form.budget),
          style: form.style,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 180000,
        }
      );

      setResult(response.data.budget);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.details ||
        err.message ||
        "Unable to generate your budget. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setForm({
      destination: "",
      travelDate: "",
      days: 5,
      travelers: 2,
      budget: 80000,
      style: "Moderate",
    });
    setResult(null);
    setError("");
  };

  const expenses = result?.expenses || {};
  const expenseItems = [
    ["🏨", "Accommodation", expenses.accommodation],
    ["🍽️", "Food & Dining", expenses.food],
    ["🚕", "Local Transport", expenses.transport],
    ["🎟️", "Activities", expenses.activities],
    ["🛍️", "Shopping", expenses.shopping],
    ["🛡️", "Emergency Reserve", expenses.emergency],
  ];

  return (
    <div className="smart-budget-page">
      <nav className="sb-navbar">
        <Link to="/" className="sb-brand">✈ TripGenie <b>AI</b></Link>
        <Link to="/dashboard" className="sb-dashboard">← Dashboard</Link>
      </nav>

      <header className="sb-hero">
        <div>
          <span className="sb-eyebrow">YOUR SMART TRAVEL FINANCE</span>
          <h1>Travel smart.<br /><span>Spend wisely.</span></h1>
          <p>
            Tell us where you're going and how much you can spend.
            Let AI plan the rest.
          </p>
        </div>
        <div className="sb-hero-art">💰</div>
      </header>

      <main className="sb-container">
        <section className="sb-form-card">
          <div className="sb-heading">
            <span>01 / YOUR TRIP</span>
            <h2>Where are you going?</h2>
            <p>Just enter a few details. No need to calculate expenses yourself.</p>
          </div>

          <form onSubmit={generatePlan}>
            <label className="sb-field">
              Destination
              <input
                name="destination"
                value={form.destination}
                onChange={update}
                placeholder="e.g. Dubai, UAE"
                required
              />
            </label>

            <div className="sb-grid">
              <label className="sb-field">
                Travel date
                <input
                  type="date"
                  name="travelDate"
                  value={form.travelDate}
                  onChange={update}
                  min={new Date().toISOString().split("T")[0]}
                  required
                />
              </label>

              <label className="sb-field">
                Number of days
                <input
                  type="number"
                  name="days"
                  min="1"
                  max="60"
                  value={form.days}
                  onChange={update}
                  required
                />
              </label>

              <label className="sb-field">
                Travellers
                <input
                  type="number"
                  name="travelers"
                  min="1"
                  max="20"
                  value={form.travelers}
                  onChange={update}
                  required
                />
              </label>

              <label className="sb-field">
                Your total budget (INR)
                <input
                  type="number"
                  name="budget"
                  min="1"
                  value={form.budget}
                  onChange={update}
                  required
                />
              </label>
            </div>

            <div className="sb-field">
              <span className="sb-label">Choose your travel style</span>
              <div className="sb-style-options">
                {[
                  ["Budget", "🎒", "Save more"],
                  ["Moderate", "🌿", "Balanced comfort"],
                  ["Luxury", "👑", "Premium stay"],
                ].map(([value, icon, description]) => (
                  <button
                    type="button"
                    key={value}
                    className={`sb-style ${form.style === value ? "active" : ""}`}
                    onClick={() => setForm((old) => ({ ...old, style: value }))}
                  >
                    <span>{icon}</span>
                    <strong>{value}</strong>
                    <small>{description}</small>
                  </button>
                ))}
              </div>
            </div>

            <button className="sb-generate" type="submit" disabled={loading}>
              {loading ? "Creating your AI budget..." : "Generate My AI Budget Plan →"}
            </button>

            {loading && (
              <p className="sb-loading">
                ✨ Analysing your destination, stay, food and travel expenses...
              </p>
            )}
            {error && <div className="sb-error">⚠ {error}</div>}
          </form>
        </section>

        {result && (
          <section className="sb-results">
            <div className="sb-result-title">
              <span>02 / YOUR PERSONAL TRAVEL PLAN</span>
              <h2>{result.title || `${form.destination} Budget Guide`}</h2>
              <p>
                {form.days} days · {form.travelers} travellers · {form.style} style
              </p>
            </div>

            <div className="sb-total-card">
              <div>
                <span>YOUR AVAILABLE BUDGET</span>
                <strong className="sb-number gold">{formatMoney(result.total_budget ?? form.budget)}</strong>
              </div>
              <div>
                <span>ESTIMATED TRIP COST</span>
                <strong className="sb-number white">{formatMoney(result.estimated_total)}</strong>
              </div>
              <div>
                <span>ESTIMATED BALANCE</span>
                <strong className={`sb-number ${Number(result.remaining_budget) >= 0 ? "green" : "red"}`}>
                  {formatMoney(result.remaining_budget)}
                </strong>
              </div>
            </div>

            <div className="sb-mini-grid">
              <article>
                <span>Daily budget</span>
                <strong className="blue">{formatMoney(result.daily_budget)}</strong>
              </article>
              <article>
                <span>Budget per person</span>
                <strong className="purple">{formatMoney(result.per_person_budget)}</strong>
              </article>
            </div>

            <div className="sb-result-card">
              <span className="sb-section-tag">03 / STAY RECOMMENDATION</span>
              <h3>🏨 Hotel budget</h3>
              <div className="sb-hotel-numbers">
                <div>
                  <span>Minimum estimated stay</span>
                  <strong>{formatMoney(result.hotel?.minimum_estimate)}</strong>
                </div>
                <div>
                  <span>Recommended stay</span>
                  <strong>{formatMoney(result.hotel?.recommended_estimate)}</strong>
                </div>
              </div>
              <p>
                {result.hotel?.accommodation_type || "Accommodation recommendation"}
                {" · "}
                {result.hotel?.nights ?? form.days} nights
              </p>
              {result.hotel?.note && <small>{result.hotel.note}</small>}

              {Array.isArray(result.hotel_recommendations) &&
                result.hotel_recommendations.length > 0 && (
                  <div className="sb-hotel-list">
                    {result.hotel_recommendations.map((hotel, index) => (
                      <div className="sb-hotel-item" key={index}>
                        <strong>{hotel.name}</strong>
                        <span>{hotel.area}</span>
                        <b>{formatMoney(hotel.estimated_nightly_cost)} / night</b>
                        {hotel.official_website && (
                          <a href={hotel.official_website} target="_blank" rel="noreferrer">
                            Official website ↗
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
            </div>

            <div className="sb-result-card">
              <span className="sb-section-tag">04 / EXPENSE BREAKDOWN</span>
              <h3>Where your money goes</h3>
              <div className="sb-expense-list">
                {expenseItems.map(([icon, name, amount]) => (
                  <div className="sb-expense" key={name}>
                    <div>
                      <span>{icon} {name}</span>
                      <strong>{formatMoney(amount)}</strong>
                    </div>
                    <div className="sb-bar">
                      <div
                        style={{
                          width: `${Math.min(
                            100,
                            (Number(amount || 0) / Math.max(Number(result.total_budget || form.budget), 1)) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="sb-result-card">
              <span className="sb-section-tag">05 / DAY-WISE PLAN</span>
              <h3>📅 Your daily spending</h3>
              <div className="sb-day-list">
                {(result.daily_expenses || []).map((day, index) => (
                  <div className="sb-day" key={index}>
                    <span className="sb-day-number">{day.day || index + 1}</span>
                    <div>
                      <strong>Day {day.day || index + 1}</strong>
                      <p>{day.description}</p>
                    </div>
                    <b>{formatMoney(day.estimated_cost)}</b>
                  </div>
                ))}
              </div>
            </div>

            <div className="sb-result-card">
              <span className="sb-section-tag">06 / AI MONEY-SAVING TIPS</span>
              <h3>✨ Travel smarter</h3>
              <ul className="sb-tips">
                {(result.saving_tips || []).map((tip, index) => (
                  <li key={index}>{tip}</li>
                ))}
              </ul>
              {result.recommendation && (
                <div className="sb-recommendation">{result.recommendation}</div>
              )}
            </div>

            <p className="sb-disclaimer">
              {result.important_note || "All amounts are estimates, not guaranteed live prices. Verify hotel rates, availability and attraction fees before booking."}
            </p>

            <button className="sb-reset" onClick={reset}>↻ Plan another trip</button>
          </section>
        )}
      </main>

      <footer className="sb-footer">
        TripGenie AI · Your Dream Trip, Designed by AI
      </footer>
    </div>
  );
}

export default BudgetPlanner;
