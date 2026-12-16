
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Register.css";

export default function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const updateField = (e) => {
    const { name, value, checked, type } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (form.password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      setMessageType("error");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setMessage("Passwords do not match.");
      setMessageType("error");
      return;
    }

    if (!form.terms) {
      setMessage("Please accept the Terms and Conditions.");
      setMessageType("error");
      return;
    }

    const nameParts = form.name.trim().split(/\s+/);
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(" ");

    try {
      setLoading(true);

      const response = await api.post("accounts/register/", {
        username: form.email.trim().toLowerCase(),
        email: form.email.trim().toLowerCase(),
        first_name: firstName,
        last_name: lastName,
        password: form.password,
        password2: form.confirmPassword,
      });

      setMessage(
        "Account created successfully! Redirecting to login..."
      );
      setMessageType("success");

      setForm({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: "",
        terms: false,
      });

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1500);

    } catch (err) {
      const data = err.response?.data;

      if (data) {
        const firstError = Object.values(data).flat()[0];

        setMessage(
          typeof firstError === "string"
            ? firstError
            : "Registration failed. Please check your details."
        );
      } else {
        setMessage(
          "Unable to connect to server. Please try again."
        );
      }

      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="tg-register-page">
      <section className="tg-register-visual">
        <Link to="/" className="tg-register-brand">
          <span>✦</span> TripGenie <small>AI</small>
        </Link>

        <div className="tg-register-visual-content">
          <span className="tg-register-kicker">START YOUR ADVENTURE</span>
          <h1>
            Every journey
            <br />
            begins with
            <br />
            <span>one dream.</span>
          </h1>

          <p>
            Join TripGenie AI and discover a smarter way to explore the world.
            Your next unforgettable journey starts here.
          </p>

          <div className="tg-register-points">
            <div><span>✦</span> Discover amazing destinations</div>
            <div><span>✦</span> Organise your travel plans</div>
            <div><span>✦</span> Save your favourite places</div>
          </div>
        </div>

        <div className="tg-register-footer">
          YOUR PERSONAL AI TRAVEL COMPANION
        </div>
      </section>

      <section className="tg-register-panel">
        <div className="tg-register-form-wrap">
          <Link to="/" className="tg-register-mobile-brand">
            ✦ TripGenie <small>AI</small>
          </Link>

          <div className="tg-register-heading">
            <span className="tg-register-label">CREATE YOUR ACCOUNT</span>
            <h2>Join the <span>journey.</span></h2>
            <p>Create your account and start exploring the world.</p>
          </div>

          <form onSubmit={handleRegister}>
            <div className="tg-register-field">
              <label htmlFor="reg-name">Full Name</label>
              <div className="tg-register-input">
                <span>♙</span>
                <input
                  id="reg-name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={updateField}
                  autoComplete="name"
                  required
                />
              </div>
            </div>

            <div className="tg-register-field">
              <label htmlFor="reg-email">Email Address</label>
              <div className="tg-register-input">
                <span>✉</span>
                <input
                  id="reg-email"
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={updateField}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="tg-register-field">
              <label htmlFor="reg-phone">Phone Number</label>
              <div className="tg-register-input">
                <span>☎</span>
                <input
                  id="reg-phone"
                  type="tel"
                  name="phone"
                  placeholder="Enter your phone number"
                  value={form.phone}
                  onChange={updateField}
                  autoComplete="tel"
                  required
                />
              </div>
            </div>

            <div className="tg-register-field">
              <label htmlFor="reg-password">Password</label>
              <div className="tg-register-input">
                <span>♙</span>
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Minimum 8 characters"
                  value={form.password}
                  onChange={updateField}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="tg-register-field">
              <label htmlFor="reg-confirm">Confirm Password</label>
              <div className="tg-register-input">
                <span>♙</span>
                <input
                  id="reg-confirm"
                  type={showConfirm ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={updateField}
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                >
                  {showConfirm ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <label className="tg-register-terms-check">
              <input
                type="checkbox"
                name="terms"
                checked={form.terms}
                onChange={updateField}
              />
              <span>
                I agree to the <a href="/terms">Terms & Conditions</a> and
                <a href="/privacy"> Privacy Policy</a>.
              </span>
            </label>

            {message && (
              <div
                className={`tg-register-message ${messageType}`}
                role="alert"
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              className="tg-register-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="tg-register-login">
            Already have an account?
            <Link to="/login"> Sign In</Link>
          </div>

          <Link to="/" className="tg-register-back">
            ← Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}
