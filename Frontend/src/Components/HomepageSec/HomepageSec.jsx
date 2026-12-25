import React, { useEffect, useRef, useState } from "react";
import "./HomepageSec.css";

const HOME_ABOUT_1 =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/jagannath-6.webp";
const HOME_ABOUT_2 =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/jagannath-1.webp";

const HomepageSec = () => {
  const sectionRef = useRef(null);

  const [visible, setVisible] = useState(false);
  const [experience, setExperience] = useState(0);

  // =====================================
  // SCROLL REVEAL
  // =====================================

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    const currentSection = sectionRef.current;
    if (currentSection) observer.observe(currentSection);

    return () => observer.disconnect();
  }, []);

  // =====================================
  // EXPERIENCE COUNTER ANIMATION
  // =====================================

  useEffect(() => {
    if (!visible) return;

    let startTime = null;
    const duration = 2200;
    let animationFrame;

    const animateCounter = (timestamp) => {
      if (!startTime) startTime = timestamp;

      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 4);

      setExperience(Math.floor(easedProgress * 3));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animateCounter);
      } else {
        setExperience(3);
      }
    };

    animationFrame = requestAnimationFrame(animateCounter);

    return () => cancelAnimationFrame(animationFrame);
  }, [visible]);

  // =====================================
  // FEATURES
  // =====================================

  const features = [
    "Puri Guest House Low Price & Under 1000 Options",
    "Instant Guest House Booking in Puri",
    "Puri Hotels Near Beach Low Price for Family",
    "Guest House in Puri Near Jagannath Temple",
  ];

  return (
    <section
      className={`homepage-about ${visible ? "about-visible" : ""}`}
      ref={sectionRef}
    >
      <div className="about-container">
        {/* =====================================
             LEFT SIDE IMAGE COLLAGE
        ====================================== */}

        <div className="about-visual">
          {/* Main Guest House Image */}
          <div className="about-main-image">
            <img
              src={HOME_ABOUT_1}
              alt="Best guest house in Puri near Jagannath Temple comfortable room"
            />
            <div className="image-overlay"></div>
            <div className="image-shine"></div>
          </div>

          {/* 3 Years Experience Badge */}
          <div className="experience-badge">
            <span className="experience-number">{experience}+</span>
            <span className="experience-years">years</span>
            <span className="experience-text">Experience</span>
            <div className="badge-decoration"></div>
          </div>

          {/* Second Coastal Stay Image */}
          <div className="about-secondary-image">
            <img
              src={HOME_ABOUT_2}
              alt="Top and luxury hotels in Puri near sea beach for family stay"
            />
            <div className="image-overlay"></div>
            <div className="image-shine"></div>
          </div>

          {/* Decorative Background Circle */}
          <div className="about-circle-decoration"></div>
        </div>

        {/* =====================================
             RIGHT SIDE CONTENT
        ====================================== */}

        <div className="about-content">
          {/* Ornament */}
          <div className="about-ornament reveal-item">
            <span></span>
            <div>❧</div>
            <span></span>
          </div>

          {/* About Label */}
          <span className="about-label reveal-item">
            BEST GUEST HOUSE IN PURI · NEAR JAGANNATH TEMPLE
          </span>

          {/* Heading */}
          <h2 className="about-heading reveal-item">
            Your Perfect Family Guest
            <br className="desktop-break" />
            House in the Heart
            <br className="desktop-break" />
            of Puri
          </h2>

          {/* Description */}
          <p className="about-description reveal-item">
            Enjoy comfort, convenience and hospitality in Puri with peaceful,
            affordable stays near Jagannath Temple and Puri Sea Beach. Whether
            you are looking for a Puri guest house at a low price, a Puri hotel
            near sea beach under 1000, family rooms near the beach, or top and
            luxury hotels in Puri near sea beach, book your budget-friendly
            accommodation in Puri today with ease.
          </p>

          {/* Service Cards */}
          <div className="about-service-cards">
            <div className="about-service-card reveal-item">
              <div className="service-icon">
                <svg viewBox="0 0 64 64" fill="none">
                  <path
                    d="M13 53H53M20 53V12L31 17V53M31 20H44L52 53M17 12H25M12 53V23M44 20V53"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <span>
                Temple &amp; Beach
                <br />
                Convenience
              </span>
            </div>

            <div className="about-service-card reveal-item">
              <div className="service-icon">
                <svg viewBox="0 0 64 64" fill="none">
                  <path
                    d="M32 7L46 12V26C46 37 38 44 32 47C26 44 18 37 18 26V12L32 7Z"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M26 25L30 29L38 20"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx="32"
                    cy="49"
                    r="5"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M13 57C13 49 21 45 27 45M51 57C51 49 43 45 37 45M8 55C8 49 12 46 17 46M56 55C56 49 52 46 47 46"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <span>
                Family &amp; Pilgrim
                <br />
                Care
              </span>
            </div>
          </div>

          {/* Features List */}
          <div className="about-features">
            {features.map((feature, index) => (
              <div
                className="about-feature reveal-item"
                key={index}
                style={{ "--item-delay": `${1.25 + index * 0.15}s` }}
              >
                <span className="feature-icon">✧</span>
                <span>{feature}</span>
              </div>
            ))}
          </div>

          {/* Book Room Button */}
          <a href="#booking" className="about-discover-button reveal-item">
            <span>Book Room</span>
            <span className="discover-arrow">→</span>
            <span className="button-shine"></span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default HomepageSec;