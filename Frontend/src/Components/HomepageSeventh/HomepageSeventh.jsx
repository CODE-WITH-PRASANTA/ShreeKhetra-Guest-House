import React, { useEffect, useRef, useState } from "react";
import { API_BASE } from "../../config/api";
import "./HomepageSeventh.css";

const QuoteIcon = () => (
  <svg
    viewBox="0 0 55 45"
    className="testimonial-quote-icon"
    aria-hidden="true"
  >
    <path
      d="M22 4C9 4 3 14 3 26v15h19V22H13c0-7 3-10 9-11V4Zm29 0C38 4 32 14 32 26v15h19V22H42c0-7 3-10 9-11V4Z"
      fill="currentColor"
    />
  </svg>
);

const TestimonialCard = ({ item }) => {
  const stars = "★".repeat(Math.max(1, Math.min(5, Math.round(item.rating || 5))));
  const photoUrl = item.photo ? `${API_BASE}${item.photo}` : "";

  return (
    <article className="testimonial-card">
      {/* big faded quote mark behind the text */}
      <span className="testimonial-watermark" aria-hidden="true">
        ”
      </span>

      <div className="testimonial-card-top">
        <div className="testimonial-quote-badge">
          <QuoteIcon />
        </div>

        <div
          className="testimonial-stars"
          aria-label={`${item.rating || 5} out of 5 stars`}
        >
          {stars}
        </div>
      </div>

      <p className="testimonial-review">{item.comment}</p>

      <div className="testimonial-divider"></div>

      <div className="testimonial-user">
        <div className="testimonial-avatar">
          {photoUrl ? (
            <img src={photoUrl} alt={item.name} loading="lazy" />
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
              {(item.name || "G").charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <div className="testimonial-user-info">
          <h3>{item.name}</h3>
          <p>{item.room || item.role || "Verified Guest"}</p>
        </div>
      </div>
    </article>
  );
};

const HomepageSeventh = () => {
  const viewportRef = useRef(null);
  const timerRef = useRef(null);

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [cardWidth, setCardWidth] = useState(0);
  const [visibleCards, setVisibleCards] = useState(4);
  const [isPaused, setIsPaused] = useState(false);
  const [transitionEnabled, setTransitionEnabled] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const fetchReviews = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/reviews?status=approved`);
        const data = await res.json();
        if (!cancelled && res.ok && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        }
      } catch {
        if (!cancelled) setReviews([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchReviews();
    return () => {
      cancelled = true;
    };
  }, []);

  const totalCards = reviews.length;
  const gap = 24;
  const shouldLoop = totalCards > visibleCards;

  // Responsive card width calculation
  useEffect(() => {
    const updateDimensions = () => {
      if (!viewportRef.current) return;

      const width = viewportRef.current.clientWidth;
      const screenWidth = window.innerWidth;

      let visible = 4;
      if (screenWidth <= 600) {
        visible = 1;
      } else if (screenWidth <= 1000) {
        visible = 2;
      }

      setVisibleCards(visible);
      setCardWidth((width - gap * (visible - 1)) / visible);
    };

    updateDimensions();

    const resizeObserver = new ResizeObserver(updateDimensions);
    if (viewportRef.current) {
      resizeObserver.observe(viewportRef.current);
    }

    window.addEventListener("resize", updateDimensions);
    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", updateDimensions);
    };
  }, [totalCards]);

  // Automatic one-card-at-a-time movement when looping
  useEffect(() => {
    if (isPaused || !cardWidth || !shouldLoop) return;

    timerRef.current = setTimeout(() => {
      setActiveIndex((previous) => previous + 1);
    }, 2000);

    return () => clearTimeout(timerRef.current);
  }, [activeIndex, isPaused, cardWidth, shouldLoop]);

  const handleTransitionEnd = () => {
    if (shouldLoop && activeIndex >= totalCards) {
      setTransitionEnabled(false);
      setActiveIndex(0);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setTransitionEnabled(true);
        });
      });
    }
  };

  const displayCards = shouldLoop
    ? [...reviews, ...reviews.slice(0, visibleCards)]
    : reviews;

  const translateX = shouldLoop ? activeIndex * (cardWidth + gap) : 0;

  return (
    <section className="homepage-testimonials">
      <div className="testimonial-container">
        {/* SECTION HEADING */}
        <div className="testimonial-heading">
          <div className="testimonial-ornament">
            <span>✦</span>
            <i></i>
            <span>❧</span>
            <i></i>
            <span>✦</span>
          </div>

          <p className="testimonial-subtitle">TESTIMONIAL</p>

          <h2>
            Our Valuable Customers
            <br />
            ratings &amp; Reviews
          </h2>
        </div>

        {loading ? (
          <p style={{ textAlign: "center", color: "#777", padding: "32px 0" }}>
            Loading guest reviews...
          </p>
        ) : totalCards === 0 ? (
          <p style={{ textAlign: "center", color: "#777", padding: "32px 0" }}>
            No guest reviews published yet.
          </p>
        ) : (
          <div
            className="testimonial-viewport"
            ref={viewportRef}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={() => setIsPaused(true)}
            onTouchEnd={() => setIsPaused(false)}
          >
            <div
              className="testimonial-track"
              onTransitionEnd={handleTransitionEnd}
              style={{
                gap: `${gap}px`,
                transform: `translateX(-${translateX}px)`,
                transition: transitionEnabled
                  ? "transform 850ms cubic-bezier(0.65, 0, 0.35, 1)"
                  : "none",
              }}
            >
              {displayCards.map((item, index) => (
                <div
                  className="testimonial-slide"
                  key={`${item._id}-${index}`}
                  style={{
                    width: `${cardWidth}px`,
                    flex: `0 0 ${cardWidth}px`,
                  }}
                >
                  <TestimonialCard item={item} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default HomepageSeventh;
