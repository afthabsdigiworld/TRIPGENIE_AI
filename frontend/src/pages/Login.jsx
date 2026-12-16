
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("accounts/login/", {
        email: email.trim(),
        password,
      });

      const storage = remember ? localStorage : sessionStorage;

      // Clear old tokens before saving the new login.
      localStorage.removeItem("access");
      localStorage.removeItem("refresh");
      sessionStorage.removeItem("access");
      sessionStorage.removeItem("refresh");

      storage.setItem("access", response.data.access);
      storage.setItem("refresh", response.data.refresh);

      navigate("/dashboard", { replace: true });

    } catch (err) {
      if (err.response?.status === 401) {
        setError("Invalid email or password. Please try again.");
      } else if (err.response?.data) {
        setError("Login failed. Please check your details.");
      } else {
        setError("Unable to connect to server. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="tg-login-page">
      <section className="tg-login-visual">
        <div className="tg-login-image-overlay"></div>

        <Link to="/" className="tg-login-brand">
          <span className="tg-brand-icon">✦</span>
          <span>TripGenie <small>AI</small></span>
        </Link>

        <div className="tg-login-story">
          <span className="tg-login-kicker">YOUR JOURNEY STARTS HERE</span>
          <h1>
            The world is
            <br />
            waiting <span>for you.</span>
          </h1>
          <p>
            Discover extraordinary places, create unforgettable memories,
            and let every journey tell a beautiful story.
          </p>

          <div className="tg-login-feature">
            <span>✦</span>
            <div>
              <strong>Explore without limits</strong>
              <small>Your next adventure is just a click away.</small>
            </div>
          </div>
        </div>

        <div className="tg-login-image-footer">
          <span>✧ YOUR PERSONAL AI TRAVEL COMPANION</span>
          <span>© 2026 TRIPGENIE AI</span>
        </div>
      </section>

      <section className="tg-login-panel">
        <div className="tg-login-form-wrap">
          <Link to="/" className="tg-mobile-brand">
            ✦ TripGenie <small>AI</small>
          </Link>

          <div className="tg-login-heading">
            <span className="tg-form-kicker">WELCOME BACK</span>
            <h2>Welcome <span>back!</span></h2>
            <p>Sign in to continue your travel journey.</p>
          </div>

          <form onSubmit={handleLogin}>
            <div className="tg-form-group">
              <label htmlFor="login-email">Email Address</label>
              <div className="tg-input-wrap">
                <span>✉</span>
                <input
                  id="login-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="tg-form-group">
              <label htmlFor="login-password">Password</label>
              <div className="tg-input-wrap">
                <span>♙</span>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="tg-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="tg-login-options">
              <label className="tg-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                className="tg-forgot"
                onClick={() =>
                  setError("Password recovery is not available yet.")
                }
              >
                Forgot password?
              </button>
            </div>

            {error && (
              <div className="tg-login-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="tg-login-submit"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="tg-login-separator">
            <span>YOUR NEXT ADVENTURE AWAITS</span>
          </div>

          <p className="tg-register-text">
            Don't have an account?
            <Link to="/register"> Create Account</Link>
          </p>

          <Link to="/" className="tg-back-home">
            ← Back to Home
          </Link>

          <p className="tg-login-terms">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </section>
    </main>
  );
}
