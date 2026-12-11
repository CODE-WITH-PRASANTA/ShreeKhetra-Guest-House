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
          package: "Contact Enquiry",
          source: "Contact Page",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to send message.");

      setFeedback({
        type: "success",
        text: "Your message has been submitted successfully!",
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
        <h1>
          Need help with your online booking, have a question or need
          <br />
          more information? Just drop us a line!
        </h1>

        <p>
          After the model, myocardinate cross-platform intellectual capital
          quickly. After maintenance, appropriately build interactive
          infrastructures.
          <br />
          Holistically support independent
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
                3949 State 38B Rte
                <br />
                Newark Valley, New York(NY), 139
              </p>
            </div>

            <div className="info-block">
              <h2>CONTACT:</h2>
              <p>
                +99 (0) 432 505 8236
                <br />
                luxivo456@gmail.com
              </p>
            </div>

            <div className="info-block">
              <h2>SOCIAL:</h2>

              <div className="social-links">
                <a href="https://facebook.com" target="_blank" rel="noreferrer">
                  f
                </a>

                <a href="https://x.com" target="_blank" rel="noreferrer">
                  X
                </a>

                <a href="https://linkedin.com" target="_blank" rel="noreferrer">
                  in
                </a>

                <a href="https://pinterest.com" target="_blank" rel="noreferrer">
                  p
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

          <h2>Fill up the form if you have any question</h2>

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
              placeholder="Your Phone*"
              required
            />

            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Your Message*"
              rows="5"
              required
            ></textarea>

            {feedback.text && (
              <p
                style={{
                  margin: "6px 0 12px",
                  fontSize: "14px",
                  fontWeight: 600,
                  color: feedback.type === "error" ? "#dc2626" : "#15803d",
                }}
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
          title="Google Map"
          src="https://maps.google.com/maps?q=New%20York%20City&t=&z=12&ie=UTF8&iwloc=&output=embed"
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