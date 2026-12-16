
import React, { useEffect, useMemo, useState } from "react";
import "./CurrencyConverter.css";

const API = "https://api.frankfurter.dev/v2";

const symbols = {
  USD: "$", EUR: "€", GBP: "£", INR: "₹", JPY: "¥",
  AED: "د.إ", CAD: "C$", AUD: "A$", CHF: "Fr",
  CNY: "¥", SGD: "S$", NZD: "NZ$", KRW: "₩",
  THB: "฿", MYR: "RM", LKR: "Rs", BDT: "৳",
  NPR: "रू", SAR: "﷼", QAR: "ر.ق", KWD: "د.ك",
  OMR: "ر.ع.", ZAR: "R", BRL: "R$", MXN: "$",
  TRY: "₺", SEK: "kr", NOK: "kr", DKK: "kr",
  HKD: "HK$", IDR: "Rp", PHP: "₱", PKR: "₨",
};

const popularCurrencies = ["INR", "USD", "EUR", "GBP", "AED", "JPY", "AUD"];

const formatMoney = (value, currency) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);

export default function CurrencyConverter() {
  const [currencies, setCurrencies] = useState([]);
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("INR");
  const [amount, setAmount] = useState("1");
  const [rate, setRate] = useState(null);
  const [rateDate, setRateDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCurrencies = async () => {
      try {
        const response = await fetch(`${API}/currencies`);
        if (!response.ok) throw new Error("Currency list unavailable.");
        const data = await response.json();
        setCurrencies(data.sort((a, b) => a.iso_code.localeCompare(b.iso_code)));
      } catch {
        setError("Unable to load currencies. Please refresh the page.");
      }
    };

    loadCurrencies();
  }, []);

  const convert = async (base = from, quote = to) => {
    if (!base || !quote) return;

    setLoading(true);
    setError("");

    try {
      if (base === quote) {
        setRate(1);
        setRateDate(new Date().toISOString().slice(0, 10));
        return;
      }

      const response = await fetch(
        `${API}/rate/${encodeURIComponent(base)}/${encodeURIComponent(quote)}`
      );

      if (!response.ok) {
        throw new Error("Exchange rate unavailable for this currency pair.");
      }

      const data = await response.json();
      setRate(data.rate);
      setRateDate(data.date);
    } catch (err) {
      setRate(null);
      setError(err.message || "Conversion failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currencies.length) convert(from, to);
  }, [from, to, currencies.length]);

  const result = useMemo(() => {
    const numericAmount = Number(amount);
    if (rate === null || !Number.isFinite(numericAmount)) return null;
    return numericAmount * rate;
  }, [amount, rate]);

  const fromCurrency = currencies.find((item) => item.iso_code === from);
  const toCurrency = currencies.find((item) => item.iso_code === to);

  const swapCurrencies = () => {
    setFrom(to);
    setTo(from);
  };

  const choosePopular = (code) => {
    setFrom("USD");
    setTo(code);
  };

  return (
    <div className="currency-page">
      <div className="currency-glow currency-glow-one"></div>
      <div className="currency-glow currency-glow-two"></div>

      <main className="currency-main">
        <section className="currency-hero">
          <span className="currency-eyebrow">
            TRIPGENIE AI • GLOBAL MONEY EXCHANGE
          </span>
          <h1>
            Money Without <span>Boundaries.</span>
          </h1>
          <p>
            Convert currencies, understand exchange rates and plan
            your international travel budget with confidence.
          </p>
        </section>

        <section className="currency-workspace">
          <div className="currency-card-heading">
            <div>
              <span className="currency-mini-label">SMART CONVERTER</span>
              <h2>Currency Converter</h2>
            </div>
            <span className="currency-live-tag">
              <i></i> RATE LOOKUP
            </span>
          </div>

          <div className="currency-input-grid">
            <div className="currency-field">
              <label>YOU SEND</label>
              <div className="currency-input-box">
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                />
                <select
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  aria-label="Source currency"
                >
                  {currencies.map((currency) => (
                    <option key={currency.iso_code} value={currency.iso_code}>
                      {currency.iso_code}
                    </option>
                  ))}
                </select>
              </div>
              <small>
                {fromCurrency?.name || "Source currency"}
              </small>
            </div>

            <button
              className="currency-swap"
              onClick={swapCurrencies}
              type="button"
              aria-label="Swap currencies"
              title="Swap currencies"
            >
              ⇄
            </button>

            <div className="currency-field">
              <label>YOU RECEIVE</label>
              <div className="currency-input-box receive-box">
                <strong>
                  {result === null
                    ? "—"
                    : new Intl.NumberFormat("en-US", {
                        maximumFractionDigits: 4,
                      }).format(result)}
                </strong>
                <select
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  aria-label="Target currency"
                >
                  {currencies.map((currency) => (
                    <option key={currency.iso_code} value={currency.iso_code}>
                      {currency.iso_code}
                    </option>
                  ))}
                </select>
              </div>
              <small>{toCurrency?.name || "Target currency"}</small>
            </div>
          </div>

          {error && <div className="currency-error">⚠️ {error}</div>}

          <div className="currency-rate-panel">
            <div>
              <span className="currency-rate-icon">↗</span>
              <div>
                <small>EXCHANGE RATE</small>
                <strong>
                  {rate === null
                    ? "Rate unavailable"
                    : `1 ${from} = ${rate.toFixed(6)} ${to}`}
                </strong>
              </div>
            </div>
            <span className="currency-rate-date">
              {loading ? "Updating..." : rateDate ? `Rate date: ${rateDate}` : ""}
            </span>
          </div>

          <button
            className="currency-convert-button"
            onClick={() => convert()}
            disabled={loading || !currencies.length}
          >
            {loading ? "Getting Exchange Rate..." : "Refresh Exchange Rate  →"}
          </button>

          <p className="currency-note">
            Reference exchange rates are indicative and may differ from
            rates offered by banks, cards and money exchange providers.
          </p>
        </section>

        <section className="popular-currency-section">
          <div className="currency-section-heading">
            <div>
              <span className="currency-eyebrow">GLOBAL CURRENCIES</span>
              <h2>Popular Conversions</h2>
            </div>
            <p>Quickly select a popular destination currency.</p>
          </div>

          <div className="popular-currency-grid">
            {popularCurrencies.map((code) => (
              <button
                className={`popular-currency-card ${to === code ? "selected" : ""}`}
                key={code}
                onClick={() => choosePopular(code)}
              >
                <span className="popular-currency-symbol">
                  {symbols[code] || code}
                </span>
                <strong>{code}</strong>
                <small>
                  {code === "INR" ? "Indian Rupee" :
                   code === "USD" ? "US Dollar" :
                   code === "EUR" ? "Euro" :
                   code === "GBP" ? "British Pound" :
                   code === "AED" ? "UAE Dirham" :
                   code === "JPY" ? "Japanese Yen" : "Australian Dollar"}
                </small>
                <span className="popular-arrow">↗</span>
              </button>
            ))}
          </div>
        </section>

        <section className="currency-travel-tip">
          <div className="travel-tip-icon">✈</div>
          <div>
            <span>TRAVEL SMARTER</span>
            <h3>Know your money before you go.</h3>
            <p>
              Check exchange rates before your next international
              adventure and plan your travel budget wisely.
            </p>
          </div>
        </section>

        <div className="currency-attribution">
          Exchange rate data by{" "}
          <a href="https://frankfurter.dev/" target="_blank" rel="noreferrer">
            Frankfurter API
          </a>
          . Rates are reference rates, not guaranteed cash exchange quotes.
        </div>
      </main>

      <footer className="currency-footer">
        <span>✦ TRIPGENIE AI</span>
        <p>Your Dream Trip, Designed by Afthab.</p>
      </footer>
    </div>
  );
}
