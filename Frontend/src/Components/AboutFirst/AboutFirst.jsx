import React, { useEffect, useRef, useState } from "react";
import "./AboutFirst.css";

const highlights = [
  { value: "30+", label: "Years of Puri Hospitality" },
  { value: "4.9★", label: "Rated Best Guest House in Puri" },
  { value: "24/7", label: "Temple & Sea Beach Guest Care" },
];

const AboutFirst = () => {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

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
      className={`about-first ${visible ? "about-first--visible" : ""}`}
      ref={sectionRef}
    >
      <div className="about-first__container">
        {/* Decorative Ornament */}
        <div className="about-first__ornament about-first__reveal">
          <span className="about-first__ornament-line"></span>
          <span className="about-first__ornament-symbol">❧</span>
          <span className="about-first__ornament-line"></span>
        </div>

        {/* Small Heading */}
        <p className="about-first__subtitle about-first__reveal">
          ABOUT OUR GUEST HOUSE – YOUR HOME AWAY FROM HOME IN PURI
        </p>

        {/* Main Heading */}
        <h1 className="about-first__heading about-first__reveal">
          Experience Warm Hospitality and Comfortable Accommodation in Puri
        </h1>

        {/* Description card */}
        <div className="about-first__content about-first__reveal">
          <span className="about-first__quote" aria-hidden="true">
            “
          </span>

          <p className="about-first__lead">
            Making Every Guest&apos;s Stay Special with Quality Hospitality —
            welcome to Srikshetra Residency, your peaceful guest house in Puri
            near Jagannath Temple and Puri Sea Beach.
          </p>

          <p>
            Recognized among travelers seeking the best guest house in Puri,
            we bring together cleanliness, genuine Odia warmth, and modern
            convenience. Whether you are searching for a Puri guest house at a
            low price, a Puri hotel near sea beach under 1000, or spacious
            Puri hotels near beach for family stays, our rooms are thoughtfully
            prepared for every kind of traveler.
          </p>

          <p>
            From quick darshan visits to relaxed coastal holidays, we make
            guest house booking in Puri effortless—offering value-driven comfort
            alongside the welcoming standards guests look for in top hotels in
            Puri near sea beach and luxury hotels in Puri near sea beach.
          </p>
        </div>

        {/* Highlights */}
        <div className="about-first__highlights">
          {highlights.map((item, index) => (
            <div
              className="about-first__highlight"
              key={item.value}
              style={{ "--about-delay": `${0.55 + index * 0.15}s` }}
            >
              <strong>{item.value}</strong>
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        {/* Hospitality Signature */}
        <div className="about-first__signature about-first__reveal">
          <div className="about-first__signature-name">Srikshetra Residency</div>

          <p className="about-first__manager">
            Hospitality &amp; Guest Care Team
            <span>Srikshetra Residency, Puri, Odisha</span>
          </p>
        </div>
      </div>
    </section>
  );
};

export default AboutFirst;