
import React, { useMemo, useState } from "react";
import "./TravelBudget.css";

const currencies = {
  INR: { symbol: "₹", name: "Indian Rupee" },
  USD: { symbol: "$", name: "US Dollar" },
  EUR: { symbol: "€", name: "Euro" },
  GBP: { symbol: "£", name: "British Pound" },
  AED: { symbol: "د.إ", name: "UAE Dirham" },
};

function TravelBudget() {
  const [currency, setCurrency] = useState("INR");
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState(5);
  const [travellers, setTravellers] = useState(2);

  const [hotel, setHotel] = useState(2500);
  const [food, setFood] = useState(800);
  const [transport, setTransport] = useState(3000);
  const [activities, setActivities] = useState(2000);
  const [other, setOther] = useState(1000);

  const [budgetLimit, setBudgetLimit] = useState(25000);
  const [customName, setCustomName] = useState("");
  const [customAmount, setCustomAmount] = useState("");
  const [customExpenses, setCustomExpenses] = useState([]);

  const symbol = currencies[currency].symbol;

  const safeNumber = (value) => Math.max(0, Number(value) || 0);

  const totals = useMemo(() => {
    const accommodation = safeNumber(hotel) * safeNumber(days);
    const meals = safeNumber(food) * safeNumber(days) * safeNumber(travellers);
    const travel = safeNumber(transport);
    const fun = safeNumber(activities) * safeNumber(travellers);
    const extras =
      safeNumber(other) +
      customExpenses.reduce((sum, item) => sum + item.amount, 0);

    return {
      accommodation,
      meals,
      travel,
      fun,
      extras,
      total: accommodation + meals + travel + fun + extras,
    };
  }, [
    hotel,
    food,
    days,
    travellers,
    transport,
    activities,
    other,
    customExpenses,
  ]);

  const formatMoney = (amount) =>
    `${symbol}${Math.round(amount).toLocaleString("en-IN")}`;

  const budgetPercentage =
    safeNumber(budgetLimit) > 0
      ? Math.min((totals.total / safeNumber(budgetLimit)) * 100, 100)
      : 0;

  const addExpense = () => {
    if (!customName.trim() || safeNumber(customAmount) <= 0) return;

    setCustomExpenses((previous) => [
      ...previous,
      {
        id: Date.now(),
        name: customName.trim(),
        amount: safeNumber(customAmount),
      },
    ]);

    setCustomName("");
    setCustomAmount("");
  };

  const removeExpense = (id) => {
    setCustomExpenses((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const resetPlanner = () => {
    setDestination("");
    setDays(5);
    setTravellers(2);
    setHotel(2500);
    setFood(800);
    setTransport(3000);
    setActivities(2000);
    setOther(1000);
    setBudgetLimit(25000);
    setCustomExpenses([]);
    setCustomName("");
    setCustomAmount("");
    setCurrency("INR");
  };

  const expenseItems = [
    { name: "Accommodation", icon: "🏨", amount: totals.accommodation },
    { name: "Food & Dining", icon: "🍽️", amount: totals.meals },
    { name: "Transportation", icon: "🚕", amount: totals.travel },
    { name: "Activities", icon: "🎟️", amount: totals.fun },
    { name: "Other Expenses", icon: "🛍️", amount: totals.extras },
  ];

  return (
    <main className="budget-page">
      <section className="budget-hero">
        <div className="budget-hero-content">
          <span className="budget-eyebrow">SMART TRAVEL FINANCE</span>
          <h1>
            Plan Smart.
            <br />
            <span>Travel More.</span>
          </h1>
          <p>
            Your journey deserves a perfect budget. Estimate your travel
            expenses and make every moment count.
          </p>
          <div className="budget-hero-tags">
            <span>✦ Easy Planning</span>
            <span>✦ Instant Calculation</span>
            <span>✦ Full Control</span>
          </div>
        </div>

        <div className="budget-hero-visual">
          <div className="budget-orbit orbit-one"></div>
          <div className="budget-orbit orbit-two"></div>
          <div className="budget-hero-icon">💰</div>
          <div className="floating-coin coin-one">₹</div>
          <div className="floating-coin coin-two">✈</div>
          <div className="floating-coin coin-three">🌍</div>
        </div>
      </section>

      <section className="budget-main">
        <div className="budget-heading">
          <div>
            <span className="budget-section-label">YOUR TRIP FINANCES</span>
            <h2>Travel Budget Planner</h2>
            <p>Enter your estimated costs to calculate your trip budget.</p>
          </div>

          <button className="budget-reset" onClick={resetPlanner}>
            ↻ Reset
          </button>
        </div>

        <div className="budget-layout">
          <div className="budget-form-column">
            <section className="budget-card">
              <div className="budget-card-title">
                <span className="budget-card-icon">🌍</span>
                <div>
                  <h3>Trip Details</h3>
                  <p>Tell us about your journey</p>
                </div>
              </div>

              <div className="budget-field">
                <label>Destination</label>
                <input
                  type="text"
                  placeholder="Where are you travelling?"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                />
              </div>

              <div className="budget-two-columns">
                <div className="budget-field">
                  <label>Duration (days)</label>
                  <input
                    type="number"
                    min="1"
                    value={days}
                    onChange={(e) => setDays(Math.max(1, safeNumber(e.target.value)))}
                  />
                </div>

                <div className="budget-field">
                  <label>Travellers</label>
                  <input
                    type="number"
                    min="1"
                    value={travellers}
                    onChange={(e) =>
                      setTravellers(Math.max(1, safeNumber(e.target.value)))
                    }
                  />
                </div>
              </div>

              <div className="budget-field">
                <label>Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                >
                  {Object.entries(currencies).map(([code, item]) => (
                    <option value={code} key={code}>
                      {code} — {item.name}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            <section className="budget-card">
              <div className="budget-card-title">
                <span className="budget-card-icon">🧾</span>
                <div>
                  <h3>Estimated Expenses</h3>
                  <p>Enter your estimated costs</p>
                </div>
              </div>

              <div className="budget-field">
                <label>🏨 Accommodation per night</label>
                <div className="budget-input-with-symbol">
                  <span>{symbol}</span>
                  <input
                    type="number"
                    min="0"
                    value={hotel}
                    onChange={(e) => setHotel(e.target.value)}
                  />
                </div>
                <small>Multiplied by the number of days.</small>
              </div>

              <div className="budget-field">
                <label>🍽️ Food per person / day</label>
                <div className="budget-input-with-symbol">
                  <span>{symbol}</span>
                  <input
                    type="number"
                    min="0"
                    value={food}
                    onChange={(e) => setFood(e.target.value)}
                  />
                </div>
              </div>

              <div className="budget-field">
                <label>🚕 Total Transportation</label>
                <div className="budget-input-with-symbol">
                  <span>{symbol}</span>
                  <input
                    type="number"
                    min="0"
                    value={transport}
                    onChange={(e) => setTransport(e.target.value)}
                  />
                </div>
              </div>

              <div className="budget-field">
                <label>🎟️ Activities per person</label>
                <div className="budget-input-with-symbol">
                  <span>{symbol}</span>
                  <input
                    type="number"
                    min="0"
                    value={activities}
                    onChange={(e) => setActivities(e.target.value)}
                  />
                </div>
              </div>

              <div className="budget-field">
                <label>🛍️ Other expenses</label>
                <div className="budget-input-with-symbol">
                  <span>{symbol}</span>
                  <input
                    type="number"
                    min="0"
                    value={other}
                    onChange={(e) => setOther(e.target.value)}
                  />
                </div>
              </div>
            </section>

            <section className="budget-card">
              <div className="budget-card-title">
                <span className="budget-card-icon">➕</span>
                <div>
                  <h3>Custom Expenses</h3>
                  <p>Add anything else to your budget</p>
                </div>
              </div>

              <div className="custom-expense-fields">
                <input
                  type="text"
                  placeholder="Expense name"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                />
                <input
                  type="number"
                  min="0"
                  placeholder={`Amount (${symbol})`}
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                />
                <button type="button" onClick={addExpense}>
                  + Add
                </button>
              </div>

              {customExpenses.length > 0 && (
                <div className="custom-expense-list">
                  {customExpenses.map((item) => (
                    <div className="custom-expense-item" key={item.id}>
                      <span>{item.name}</span>
                      <strong>{formatMoney(item.amount)}</strong>
                      <button
                        type="button"
                        onClick={() => removeExpense(item.id)}
                        aria-label={`Remove ${item.name}`}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <aside className="budget-summary-column">
            <section className="budget-total-card">
              <span className="summary-overline">YOUR ESTIMATED TRIP COST</span>
              <p className="summary-destination">
                {destination.trim() || "Your next adventure"} 
              </p>
              <h2>{formatMoney(totals.total)}</h2>
              <span className="summary-caption">
                Estimated total for {days} days · {travellers} traveller
                {travellers === 1 ? "" : "s"}
              </span>

              <div className="summary-divider"></div>

              <div className="summary-stat">
                <span>Average per day</span>
                <strong>{formatMoney(totals.total / days)}</strong>
              </div>
              <div className="summary-stat">
                <span>Average per traveller</span>
                <strong>{formatMoney(totals.total / travellers)}</strong>
              </div>
            </section>

            <section className="budget-card breakdown-card">
              <div className="budget-card-title">
                <span className="budget-card-icon">📊</span>
                <div>
                  <h3>Expense Breakdown</h3>
                  <p>Where your money goes</p>
                </div>
              </div>

              {expenseItems.map((item) => {
                const percentage =
                  totals.total > 0 ? (item.amount / totals.total) * 100 : 0;

                return (
                  <div className="breakdown-item" key={item.name}>
                    <div className="breakdown-top">
                      <span>
                        {item.icon} {item.name}
                      </span>
                      <strong>{formatMoney(item.amount)}</strong>
                    </div>
                    <div className="breakdown-track">
                      <div
                        className="breakdown-fill"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}

              {customExpenses.map((item) => (
                <div className="custom-breakdown" key={item.id}>
                  <span>＋ {item.name}</span>
                  <strong>{formatMoney(item.amount)}</strong>
                </div>
              ))}
            </section>

            <section className="budget-card budget-limit-card">
              <div className="budget-card-title">
                <span className="budget-card-icon">🎯</span>
                <div>
                  <h3>Budget Limit</h3>
                  <p>Set your spending target</p>
                </div>
              </div>

              <div className="budget-field">
                <label>Your maximum budget</label>
                <div className="budget-input-with-symbol">
                  <span>{symbol}</span>
                  <input
                    type="number"
                    min="0"
                    value={budgetLimit}
                    onChange={(e) => setBudgetLimit(e.target.value)}
                  />
                </div>
              </div>

              <div className="limit-progress-track">
                <div
                  className={`limit-progress-fill ${
                    totals.total > safeNumber(budgetLimit) ? "over-limit" : ""
                  }`}
                  style={{ width: `${budgetPercentage}%` }}
                ></div>
              </div>

              <div className="limit-status">
                <span>{Math.round(budgetPercentage)}% used</span>
                <strong
                  className={
                    totals.total > safeNumber(budgetLimit) ? "over-budget" : ""
                  }
                >
                  {totals.total > safeNumber(budgetLimit)
                    ? `${formatMoney(totals.total - safeNumber(budgetLimit))} over`
                    : `${formatMoney(safeNumber(budgetLimit) - totals.total)} left`}
                </strong>
              </div>

              <p className="budget-status-message">
                {totals.total > safeNumber(budgetLimit)
                  ? "⚠️ Your estimated expenses exceed your budget."
                  : "✓ Your estimated expenses are within your budget."}
              </p>
            </section>

            <p className="budget-disclaimer">
              * These are estimates based on the amounts you enter. Actual
              travel costs may vary. This planner does not fetch live prices.
            </p>
          </aside>
        </div>
      </section>
    </main>
  );
}

export default TravelBudget;
