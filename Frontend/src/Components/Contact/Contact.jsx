import React, { useState } from "react";
import { API_BASE } from "../../config/api";
import "./Contact.css";

const Contact = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: "", text: "" });

    try {
      const res = await fetch(`${API_BASE}/api/enquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          message: form.message,
          package: "Puri Stay & Booking Enquiry",
          source: "Contact Page",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to send message.");

      setFeedback({
        type: "success",
        text: "Your message has been submitted successfully! Our Srikshetra Residency team will contact you shortly.",
      });
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Could not send message. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="contact-page">
      {/* Heading Section */}
      <div className="contact-heading">
        <span className="contact-eyebrow">
          SRIKSHETRA RESIDENCY · BEST GUEST HOUSE IN PURI
        </span>

        <h1>
          Guest House Booking in Puri Near
          <br />
          Jagannath Temple &amp; Sea Beach
        </h1>

        <p>
          Welcome to your comfortable stay in Puri, Odisha. Whether you are
          looking for a Puri guest house at a low price, a Puri hotel near sea
          beach under 1000, Puri hotels near beach for family, or top and
          luxury sea beach stays, reach out to us today.
        </p>
      </div>

      {/* Contact Content */}
      <div className="contact-container">
        {/* Left Contact Information */}
        <div className="contact-info">
          <div className="contact-info-inner">
            <div className="info-block">
              <h2>LOCATION:</h2>
              <p>
                Srikshetra Residency
                <br />
                Grand Road &amp; Sea Beach Road Area
                <br />
                Puri, Odisha – 752001, India
              </p>
            </div>

            <div className="info-block">
              <h2>CONTACT:</h2>
              <p>
                <a href="tel:+917735682314">+91 77356 82314</a>
                <br />
                <a href="mailto:srikshetraresidency.puri@gmail.com">
                  srikshetraresidency.puri@gmail.com
                </a>
              </p>
            </div>

            <div className="info-block">
              <h2>NEARBY &amp; STAY HOURS:</h2>
              <p>
                Near Shree Jagannath Temple &amp; Puri Sea Beach
                <br />
                24/7 Check-In &amp; Guest Support
              </p>
            </div>

            <div className="info-block">
              <h2>SOCIAL:</h2>

              <div className="social-links">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                >
                  f
                </a>

                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="X"
                >
                  X
                </a>

                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                >
                  ig
                </a>

                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                >
                  in
                </a>

                <a
                  href="https://www.youtube.com"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right Contact Form */}
        <div className="contact-form-section">
          <h2>Book Your Budget-Friendly Accommodation in Puri Today</h2>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your Name*"
              required
            />

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Your Email*"
              required
            />

            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="Your Mobile Number (+91)*"
              required
            />

            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Tell us your check-in dates, family size, or room preference (low price, under 1000 near beach, or near Jagannath Temple)*"
              rows="5"
              required
            ></textarea>

            {feedback.text && (
              <p
                className={`contact-feedback ${
                  feedback.type === "error"
                    ? "contact-feedback--error"
                    : "contact-feedback--success"
                }`}
                role="alert"
              >
                {feedback.text}
              </p>
            )}

            <button type="submit" disabled={submitting}>
              {submitting ? "SENDING..." : "SEND A MESSAGE"} <span>→</span>
            </button>
          </form>
        </div>
      </div>

      {/* Google Map */}
      <div className="contact-map">
        <iframe
          title="Srikshetra Residency Puri Odisha Location Map"
          src="https://maps.google.com/maps?q=Puri%2C%20Odisha%20752001&t=&z=14&ie=UTF8&iwloc=&output=embed"
          width="100%"
          height="450"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        ></iframe>
      </div>
    </div>
  );
};

export default Contact;