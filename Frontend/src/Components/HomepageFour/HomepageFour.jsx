import React, { useEffect, useRef, useState } from "react";
import "./HomepageFour.css";

const WHY_CHOOSE_1 =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/jagannath-3.webp";
const WHY_CHOOSE_2 =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/jagannath-6.webp";

const HomepageFour = () => {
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
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      className={`why-section ${isVisible ? "why-visible" : ""}`}
      ref={sectionRef}
    >
      <div className="why-container">
        {/* LEFT CONTENT */}
        <div className="why-content">
          <div className="why-subtitle">
            <div className="why-ornament">
              <span></span>
              <div>❧</div>
              <span></span>
            </div>
            <p>WHY CHOOSE SRIKSHETRA RESIDENCY</p>
          </div>

          <h2 className="why-heading">
            Why Srikshetra Residency
            <br />
            Is Trusted in Puri
          </h2>

          <p className="why-description">
            At Srikshetra Residency, your comfort, safety, and peace of mind
            come first. Making guest house booking in Puri effortless, we
            welcome guests exploring top hotels in Puri near sea beach and
            luxury hotels in Puri near sea beach, with clean rooms, attentive
            care, and round-the-clock hospitality.
          </p>

          {/* FEATURES */}
          <div className="why-features">
            <div className="why-feature">
              <div className="why-feature-icon">
                <svg viewBox="0 0 64 64" fill="none">
                  <path d="M8 55h48M15 55V31l17-13 17 13v24" />
                  <path d="M23 55V40h18v15M27 13l5-7 5 7M32 6v11" />
                  <path d="M8 27l7-10 7 10M4 27h22M46 31h10v24" />
                  <path d="M50 38h3M50 44h3M50 50h3M25 45h4M35 45h4" />
                </svg>
              </div>
              <span>
                Guest House
                <br />
                Booking in Puri
              </span>
            </div>

            <div className="why-feature">
              <div className="why-feature-icon">
                <svg viewBox="0 0 64 64" fill="none">
                  <path d="M6 29L32 7l26 22M11 25v32h42V25" />
                  <path d="M18 39h28v12H18zM23 39v-5h18v5" />
                  <path d="M14 57v-6M50 57v-6M25 16h14" />
                  <path d="M42 18l5-5 5 5M47 13v10" />
                  <path d="M22 45h5M37 45h5" />
                </svg>
              </div>
              <span>
                Top &amp; Luxury
                <br />
                Sea Beach Stays
              </span>
            </div>
          </div>

          <div className="why-divider"></div>

          <div className="why-highlight">
            <span className="highlight-arrow">→</span>
            <p>
              Seamless guest house booking in Puri with easy access to top
              hotels in Puri near sea beach and luxury hotels in Puri near sea
              beach.
            </p>
          </div>

          <a href="/about" className="why-button">
            <span className="why-button-text">DISCOVER SRIKSHETRA</span>
            <span className="why-button-arrow">→</span>
          </a>
        </div>

        {/* RIGHT IMAGE CARDS */}
        <div className="why-visuals">
          <div className="why-circle"></div>

          <div className="why-image-card why-image-one">
            <img
              src={WHY_CHOOSE_1}
              alt="Srikshetra Residency guest house booking in Puri dining and hospitality"
            />
          </div>

          <div className="why-image-card why-image-two">
            <img
              src={WHY_CHOOSE_2}
              alt="Top and luxury hotels in Puri near sea beach at Srikshetra Residency"
            />
          </div>

          <div className="customer-badge">
            <h3>4k+</h3>
            <p>
              Happy
              <br />
              Guests
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomepageFour;