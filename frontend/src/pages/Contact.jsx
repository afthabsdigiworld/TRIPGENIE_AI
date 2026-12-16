
import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Contact.css";

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setStatus("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.name.trim() || !form.email.trim() ||
        !form.subject.trim() || !form.message.trim()) {
      setStatus("Please complete all fields.");
      return;
    }

    setLoading(true);

    // Frontend demo only: connect this form to Django REST API later.
    window.setTimeout(() => {
      setLoading(false);
      setStatus(
        "Thank you! Your message has been prepared. Message delivery will work after backend integration."
      );
      setForm({ name: "", email: "", subject: "", message: "" });
    }, 700);
  };

  return (
    <main className="contact-page">
      <section className="contact-hero">
        <div className="contact-hero-content">
          <span className="contact-eyebrow">
            <span></span> WE ARE HERE TO HELP
          </span>

          <h1>
            Let's start a
            <br />
            <em>conversation.</em>
          </h1>

          <p>
            Have a question, an idea, or need help planning your next
            adventure? We'd love to hear from you.
          </p>

          <a href="#contact-form" className="contact-hero-btn">
            Get in touch <span>↓</span>
          </a>
        </div>

        <div className="contact-hero-image">
          <img
            src="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1100&auto=format&fit=crop"
            alt="Beautiful destination beside a lake"
          />
          <div className="contact-image-overlay"></div>
          <div className="contact-image-caption">
            <span>TRAVEL. DISCOVER. CONNECT.</span>
            <strong>Your journey matters to us.</strong>
          </div>
        </div>
      </section>

      <section className="contact-main">
        <div className="contact-info">
          <span className="contact-section-label">CONTACT INFORMATION</span>
          <h2>We'd love to hear from you.</h2>
          <p className="contact-info-description">
            Send us your questions or suggestions. Our contact details and
            social channels are listed below.
          </p>

          <div className="contact-info-list">
            <div className="contact-info-item">
              <div className="contact-info-icon">✉</div>
              <div>
                <span>Email</span>
                <a href="mailto:hello@tripgenie.ai">
                  hello@tripgenie.ai
                </a>
              </div>
            </div>

            <div className="contact-info-item">
              <div className="contact-info-icon">⌖</div>
              <div>
                <span>Website</span>
                <a href="https://tripgenie.ai" target="_blank" rel="noreferrer">
                  www.tripgenie.ai
                </a>
              </div>
            </div>

            <div className="contact-info-item">
              <div className="contact-info-icon">◷</div>
              <div>
                <span>Availability</span>
                <p>Online support · Contact anytime</p>
              </div>
            </div>
          </div>

          <div className="contact-socials">
            <span>FOLLOW OUR JOURNEY</span>
            <div>
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">
                Instagram ↗
              </a>
              <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">
                LinkedIn ↗
              </a>
              <a href="https://www.facebook.com/" target="_blank" rel="noreferrer">
                Facebook ↗
              </a>
            </div>
          </div>

          <div className="contact-note">
            <span>✦</span>
            <p>
              "The world is full of beautiful places. Let us help you
              discover yours."
            </p>
          </div>
        </div>

        <div className="contact-form-card" id="contact-form">
          <span className="contact-section-label">SEND US A MESSAGE</span>
          <h2>Let's talk.</h2>
          <p>Fill in the details below and tell us how we can help.</p>

          <form onSubmit={handleSubmit}>
            <div className="contact-input-row">
              <div className="contact-field">
                <label htmlFor="contact-name">Your name</label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email">Email address</label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="contact-field">
              <label htmlFor="contact-subject">Subject</label>
              <input
                id="contact-subject"
                type="text"
                name="subject"
                placeholder="What is this about?"
                value={form.subject}
                onChange={handleChange}
                required
              />
            </div>

            <div className="contact-field">
              <label htmlFor="contact-message">Your message</label>
              <textarea
                id="contact-message"
                name="message"
                rows="5"
                placeholder="Write your message here..."
                value={form.message}
                onChange={handleChange}
                required
              />
            </div>

            {status && (
              <div className="contact-form-status" role="status">
                {status}
              </div>
            )}

            <button type="submit" disabled={loading}>
              {loading ? "Preparing..." : "Send Message"}
              <span>↗</span>
            </button>
          </form>

          <div className="contact-privacy-note">
            Your information is only for this contact enquiry.
          </div>
        </div>
      </section>

      <section className="contact-bottom">
        <span>YOUR DREAM TRIP, DESIGNED BY AFTHAB.</span>
        <h2>Every great journey begins with a conversation.</h2>
        <Link to="/explore">Explore the world ↗</Link>
      </section>
    </main>
  );
}
