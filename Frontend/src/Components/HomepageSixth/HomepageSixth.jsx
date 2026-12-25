import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./HomepageSixth.css";

const OFFER_IMAGE =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/image-2.webp";

const HomepageSixth = () => {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      className={`offers-section ${isVisible ? "offers-visible" : ""}`}
      ref={sectionRef}
    >
      <div className="offers-container">
        {/* SECTION HEADER */}
        <div className="offers-header">
          <div className="offers-heading">
            <div className="offers-ornament">
              <span>✦</span>
              <i></i>
              <span>❧</span>
              <i></i>
              <span>✦</span>
            </div>

            <p className="offers-subtitle">
              PURI GUEST HOUSE LOW PRICE &amp; EXCLUSIVE OFFERS
            </p>

            <h2>
              Budget-Friendly Puri Stays
              <br />
              Near Temple &amp; Sea Beach
            </h2>
          </div>

          <Link to="/offer" className="all-offers-button">
            <span className="btn-text">VIEW ALL OFFERS</span>
            <span className="btn-arrow">→</span>
          </Link>
        </div>

        {/* MAIN CONTENT */}
        <div className="offers-content">
          {/* LEFT OFFER CONTENT */}
          <div className="offers-left">
            <p className="offers-description">
              Enjoy low-price Puri guest house rooms, budget stays under 1000
              near the sea beach, and family packages near Jagannath Temple.
            </p>

            {/* OFFER COUPON */}
            <div className="offer-coupon">
              <div className="offer-details">
                <p className="offer-discount">30% OFF · LOW PRICE DEAL</p>

                <h3>Family &amp; Beach Guest Rooms</h3>

                <p className="offer-copy">
                  Spacious, clean rooms for families and pilgrims with quick
                  access to Puri Sea Beach and Jagannath Temple.
                </p>

                <Link to="/rooms" className="book-offer-button">
                  <span className="btn-text">BOOK NOW</span>
                  <span className="btn-arrow">→</span>
                </Link>
              </div>

              {/* OFFER TAG */}
              <div className="offer-tag">
                <svg viewBox="0 0 70 100" fill="none">
                  <path
                    d="M28 27C10 15 17 3 33 4C49 5 55 21 40 35L31 45"
                    stroke="#0a5a78"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <path
                    d="M23 34L52 29L65 87L13 96L3 43L23 34Z"
                    fill="#f4c776"
                    stroke="#e8892a"
                    strokeWidth="2"
                  />
                  <circle cx="27" cy="39" r="4" fill="#0a5a78" />
                  <text
                    x="37"
                    y="59"
                    textAnchor="middle"
                    fill="#0a5a78"
                    fontSize="10"
                    fontWeight="bold"
                    transform="rotate(-12 37 59)"
                  >
                    HOT
                  </text>
                  <text
                    x="37"
                    y="70"
                    textAnchor="middle"
                    fill="#12303f"
                    fontSize="9"
                    fontWeight="bold"
                    transform="rotate(-12 37 70)"
                  >
                    OFFER
                  </text>
                </svg>
              </div>
            </div>
          </div>

          {/* RIGHT IMAGE */}
          <div className="offers-image-wrapper">
            <div className="offers-image">
              <img
                src={OFFER_IMAGE}
                alt="Best guest house in Puri near sea beach and Jagannath Temple special stay offer"
                loading="lazy"
              />

              <div className="offers-image-overlay"></div>

              <div className="image-caption">
                <span>TOP &amp; LUXURY STAYS NEAR SEA BEACH</span>
                <h3>Comfort, Family Care &amp; Low Price</h3>
              </div>

              <div className="image-floating-badge">
                <span>SAVE UP TO</span>
                <strong>30%</strong>
                <small>OFF</small>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomepageSixth;