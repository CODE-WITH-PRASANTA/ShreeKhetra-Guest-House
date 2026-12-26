  import React, { useEffect, useRef, useState } from "react";
import "./HomepageTenth.css";

const BG_TOUR_IMAGE =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/jagannath-2.webp";

// Paste your YouTube / Vimeo EMBED link here, for example:
// "https://www.youtube.com/embed/YOUR_VIDEO_ID"
const VIDEO_URL = "";

const stats = [
  { value: "30+", label: "Years in Puri Hospitality" },
  { value: "4k+", label: "Happy Family & Pilgrim Guests" },
  { value: "₹999", label: "Low Price Stays Near Beach" },
];

const HomepageTenth = () => {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Scroll reveal
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(section);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Close video with Escape + stop page scrolling behind it
  useEffect(() => {
    if (!isPlaying) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsPlaying(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isPlaying]);

  return (
    <section
      className={`hero-tenth-section ${isVisible ? "hero-visible" : ""}`}
      ref={sectionRef}
    >
      {/* Background Image with Overlay */}
      <div className="hero-tenth-bg">
        <img
          src={BG_TOUR_IMAGE}
          alt="Best guest house in Puri near Jagannath Temple and sea beach virtual tour"
          loading="lazy"
        />
        <div className="hero-tenth-overlay"></div>
      </div>

      {/* Main Content Container */}
      <div className="hero-tenth-container">
        {/* Left Text Content */}
        <div className="hero-tenth-content">
          <div className="hero-tenth-ornament">
            <span>✦</span>
            <i></i>
            <span>❧</span>
            <i></i>
            <span>✦</span>
          </div>

          <h1 className="hero-tenth-title">
            Best Guest House in Puri <br />
            <span>Near Temple &amp; Sea Beach</span>
          </h1>

          <p className="hero-tenth-description">
            Experience a peaceful and affordable stay near Jagannath Temple at
            Srikshetra Residency. From low-price Puri guest house rooms and
            stays under 1000 near the sea beach to family rooms near Puri beach
            and luxury sea beach options, enjoy effortless guest house booking in
            Puri.
          </p>

          <div className="hero-tenth-actions">
            <a href="/contact" className="hero-tenth-btn">
              <span className="hero-btn-text">BOOK YOUR STAY</span>
              <span className="hero-btn-arrow">→</span>
            </a>
          </div>

          {/* Quick stats */}
          <div className="hero-tenth-stats">
            {stats.map((item) => (
              <div className="hero-stat" key={item.label}>
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Play Button */}
        <div className="hero-tenth-right">
          <button
            className="hero-tenth-play-btn"
            onClick={() => setIsPlaying(true)}
            aria-label="Watch Srikshetra Residency Puri tour video"
          >
            <span className="play-pulse-ring"></span>
            <span className="play-pulse-ring-two"></span>
            <span className="play-icon-wrapper">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5.14v13.72a1 1 0 0 0 1.5.87l11-6.86a1 1 0 0 0 0-1.74l-11-6.86a1 1 0 0 0-1.5.87z" />
              </svg>
            </span>
          </button>
          <span className="hero-play-label">Watch Stay Tour</span>
        </div>
      </div>

      {/* VIDEO MODAL */}
      {isPlaying && (
        <div
          className="hero-modal"
          onClick={() => setIsPlaying(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Srikshetra Residency Puri tour video"
        >
          <button
            className="hero-modal-close"
            onClick={() => setIsPlaying(false)}
            aria-label="Close video"
          >
            ×
          </button>

          <div
            className="hero-modal-box"
            onClick={(event) => event.stopPropagation()}
          >
            {VIDEO_URL ? (
              <iframe
                src={`${VIDEO_URL}${VIDEO_URL.includes("?") ? "&" : "?"}autoplay=1`}
                title="Srikshetra Residency Puri tour video"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="hero-modal-empty">
                <h3>Puri Stay Tour Coming Soon</h3>
                <p>Add your video embed link in VIDEO_URL to play it here.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default HomepageTenth;