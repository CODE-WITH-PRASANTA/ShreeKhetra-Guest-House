import React, { useEffect, useRef, useState } from "react";
import { API_BASE } from "../../config/api";
import "./OurClients.css";

const OurClients = () => {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchReviews = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/reviews?status=approved`);
        const data = await res.json();
        if (!cancelled && res.ok && Array.isArray(data.reviews)) {
          setClients(data.reviews);
        }
      } catch {
        if (!cancelled) setClients([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchReviews();
    return () => {
      cancelled = true;
    };
  }, []);

  const nextSlide = () => {
    if (!clients.length) return;
    setActiveIndex((prev) => (prev + 1) % clients.length);
  };

  const previousSlide = () => {
    if (!clients.length) return;
    setActiveIndex((prev) => (prev - 1 + clients.length) % clients.length);
  };

  const visibleCount = Math.min(3, clients.length);
  const visibleClients = Array.from({ length: visibleCount }, (_, i) => {
    return clients[(activeIndex + i) % clients.length];
  });

  const avgRating = clients.length
    ? (clients.reduce((s, c) => s + (c.rating || 5), 0) / clients.length).toFixed(1)
    : "0.0";

  return (
    <section
      className={`our-clients ${visible ? "our-clients--visible" : ""}`}
      ref={sectionRef}
    >
      <div className="our-clients__background-circle our-clients__background-circle--one"></div>
      <div className="our-clients__background-circle our-clients__background-circle--two"></div>

      <div className="our-clients__container">
        <div className="our-clients__heading">
          <div className="our-clients__ornament">
            <span></span>
            <span className="our-clients__ornament-icon">❧</span>
            <span></span>
          </div>

          <p className="our-clients__eyebrow">OUR HAPPY CLIENTS</p>

          <h2>
            What Our Guests
            <span> Say About Us</span>
          </h2>

          <p className="our-clients__subtitle">
            Beautiful experiences, unforgettable memories and heartfelt stories
            from the guests who make our hotel special.
          </p>

          <div className="our-clients__heading-line"></div>
        </div>

        <div className="our-clients__stats">
          <div className="our-clients__stat">
            <div className="our-clients__stat-icon">★</div>
            <div>
              <h3>
                {avgRating}
                <span>/5</span>
              </h3>
              <p>Guest Satisfaction</p>
            </div>
          </div>

          <div className="our-clients__stat-divider"></div>

          <div className="our-clients__stat">
            <div className="our-clients__stat-icon">✦</div>
            <div>
              <h3>{clients.length}</h3>
              <p>Published Reviews</p>
            </div>
          </div>
        </div>

        {loading ? (
          <p style={{ textAlign: "center", color: "#777", padding: "32px 0" }}>
            Loading guest reviews...
          </p>
        ) : clients.length === 0 ? (
          <p style={{ textAlign: "center", color: "#777", padding: "32px 0" }}>
            No guest reviews published yet.
          </p>
        ) : (
          <>
            <div className="our-clients__cards">
              {visibleClients.map((client, index) => (
                <article
                  className="our-clients__card"
                  key={`${client._id}-${index}`}
                  style={{ "--client-index": index }}
                >
                  <div className="our-clients__card-top">
                    <div className="our-clients__quote-mark">“</div>
                    <div
                      className="our-clients__stars"
                      aria-label={`${client.rating} out of 5 stars`}
                    >
                      {"★".repeat(Math.max(1, Math.min(5, Math.round(client.rating || 5))))}
                    </div>
                  </div>

                  <p className="our-clients__review">{client.comment}</p>

                  <div className="our-clients__card-bottom">
                    <div className="our-clients__client-info">
                      <div className="our-clients__avatar">
                        {client.photo ? (
                          <img
                            src={`${API_BASE}${client.photo}`}
                            alt={client.name}
                            loading="lazy"
                          />
                        ) : (
                          <span
                            style={{
                              width: "100%",
                              height: "100%",
                              display: "grid",
                              placeItems: "center",
                              fontWeight: 700,
                              background: "#e2e8f0",
                              color: "#1e293b",
                              borderRadius: "50%",
                            }}
                          >
                            {(client.name || "G").charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="our-clients__client-details">
                        <h3>{client.name}</h3>
                        <p>{client.room || client.role || "Verified Guest"}</p>
                      </div>
                    </div>

                    <div className="our-clients__verified" title="Guest testimonial">
                      <span>✓</span>
                    </div>
                  </div>

                  {client.location && (
                    <div className="our-clients__location">
                      <span>⌖</span>
                      {client.location}
                    </div>
                  )}

                  <div className="our-clients__card-decoration"></div>
                </article>
              ))}
            </div>

            {clients.length > 1 && (
              <div className="our-clients__controls">
                <div className="our-clients__dots">
                  {clients.map((client, index) => (
                    <button
                      key={client._id}
                      className={`our-clients__dot ${
                        activeIndex === index ? "active" : ""
                      }`}
                      onClick={() => setActiveIndex(index)}
                      aria-label={`Show testimonial ${index + 1}`}
                      aria-current={activeIndex === index ? "true" : undefined}
                    />
                  ))}
                </div>

                <div className="our-clients__arrows">
                  <button
                    type="button"
                    onClick={previousSlide}
                    aria-label="Previous testimonials"
                  >
                    <span>←</span>
                  </button>

                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next testimonials"
                  >
                    <span>→</span>
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        <div className="our-clients__bottom">
          <span></span>
          <p>YOUR COMFORT IS OUR GREATEST REWARD</p>
          <span></span>
        </div>
      </div>
    </section>
  );
};

export default OurClients;
