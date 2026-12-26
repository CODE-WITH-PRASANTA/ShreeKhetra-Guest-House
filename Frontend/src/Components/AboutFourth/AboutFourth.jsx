import React, { useEffect, useRef, useState } from "react";
import "./AboutFourth.css";

const ABOUT_FOURTH_IMG =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/jagannath-3.webp";

const hotelBenefits = [
  "Guest House in Puri Near Jagannath Temple",
  "Puri Guest House Low Price & Under 1000 Options",
  "Puri Hotels Near Beach Low Price for Family",
  "Instant Guest House Booking in Puri",
];

const AboutFourth = () => {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  // Start the animations only when the section is on screen
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      className={`about-fourth ${visible ? "about-fourth--visible" : ""}`}
      ref={sectionRef}
    >
      <div className="about-fourth__container">
        {/* Left Content */}
        <div className="about-fourth__content">
          {/* Decorative Ornament */}
          <div className="about-fourth__ornament">
            <span></span>
            <b>❧</b>
            <span></span>
          </div>

          <p className="about-fourth__eyebrow">
            ABOUT OUR GUEST HOUSE – YOUR HOME AWAY FROM HOME IN PURI
          </p>

          <h2 className="about-fourth__heading">
            Making Every Guest&apos;s Stay Special
            <br className="about-fourth__desktop-break" />
            with Quality Hospitality in Puri
          </h2>

          <p className="about-fourth__description">
            Welcome to your comfortable stay in Puri, Odisha at Srikshetra
            Residency—recognized among travelers looking for the best guest
            house in Puri. Experience a peaceful and affordable stay near
            Jagannath Temple and Puri Sea Beach, whether you need a Puri guest
            house at a low price, a Puri hotel near sea beach under 1000, Puri
            hotels near beach for family stays, or the comfort expected from top
            and luxury hotels in Puri near sea beach.
          </p>

          {/* Benefits */}
          <div className="about-fourth__benefits">
            {hotelBenefits.map((benefit, index) => (
              <div className="about-fourth__benefit" key={index}>
                <span className="about-fourth__check">
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M5 12.5L10 17.5L19 7.5" />
                  </svg>
                </span>

                <span>{benefit}</span>
              </div>
            ))}
          </div>

          {/* Book Now Button */}
          <a href="/rooms" className="about-fourth__button">
            <span className="about-fourth__button-text">BOOK YOUR STAY</span>

            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M4 12H19M13 6L19 12L13 18" />
            </svg>
          </a>
        </div>

        {/* Right Image */}
        <div className="about-fourth__visual">
          <div className="about-fourth__image-frame">
            <img
              src={ABOUT_FOURTH_IMG}
              alt="Srikshetra Residency - Best guest house in Puri near Jagannath Temple and sea beach"
              className="about-fourth__image"
              loading="lazy"
            />

            <div className="about-fourth__image-overlay"></div>

            <div className="about-fourth__image-caption">
              <span>SRIKSHETRA RESIDENCY · PURI, ODISHA</span>
              <p>Your Perfect Family Guest House in the Heart of Puri.</p>
              <i className="about-fourth__caption-line"></i>
            </div>
          </div>

          {/* Decorative frame behind the image */}
          <div className="about-fourth__corner"></div>
        </div>
      </div>
    </section>
  );
};

export default AboutFourth;