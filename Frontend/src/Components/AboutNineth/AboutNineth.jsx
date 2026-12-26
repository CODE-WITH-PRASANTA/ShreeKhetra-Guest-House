import React from "react";
import "./AboutNineth.css";

const R2_BASE = "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets";
const JAGANNATH_1 = `${R2_BASE}/jagannath-1.webp`;
const JAGANNATH_2 = `${R2_BASE}/jagannath-2.webp`;
const JAGANNATH_3 = `${R2_BASE}/jagannath-3.webp`;
const JAGANNATH_4 = `${R2_BASE}/jagannath-4.webp`;
const JAGANNATH_5 = `${R2_BASE}/jagannath-5.webp`;
const JAGANNATH_6 = `${R2_BASE}/jagannath-6.webp`;

/* =========================================
   CUSTOM INSTAGRAM SVG ICON
   No external icon package required
========================================= */

const InstagramIcon = ({ size = 24 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
};

/* =========================================
   GALLERY IMAGES
========================================= */

const galleryImages = [
  {
    id: 1,
    image: JAGANNATH_1,
    alt: "Shree Jagannath Temple and sacred heritage view 1",
  },
  {
    id: 2,
    image: JAGANNATH_2,
    alt: "Shree Jagannath Temple and sacred heritage view 2",
  },
  {
    id: 3,
    image: JAGANNATH_3,
    alt: "Shree Jagannath Temple and sacred heritage view 3",
  },
  {
    id: 4,
    image: JAGANNATH_4,
    alt: "Shree Jagannath Temple and sacred heritage view 4",
  },
  {
    id: 5,
    image: JAGANNATH_5,
    alt: "Shree Jagannath Temple and sacred heritage view 5",
  },
  {
    id: 6,
    image: JAGANNATH_6,
    alt: "Shree Jagannath Temple and sacred heritage view 6",
  },
];

/* Replace with your real Instagram page link */
const INSTAGRAM_LINK = "https://www.instagram.com/";

/* =========================================
   SINGLE PHOTO CARD
========================================= */

const GalleryCard = ({ item, hidden = false }) => (
  <a
    href={INSTAGRAM_LINK}
    target="_blank"
    rel="noopener noreferrer"
    className="about-nineth-card"
    aria-label={`View ${item.alt} on Instagram`}
    tabIndex={hidden ? -1 : undefined}
  >
    <div className="about-nineth-frame">
      <img
        src={item.image}
        alt={item.alt}
        width="340"
        height="240"
        loading={hidden ? "lazy" : "eager"}
        decoding="async"
        draggable="false"
      />

      {/* Always-visible label */}
      <span className="about-nineth-tag" aria-hidden="true">
        <InstagramIcon size={13} />
        CURATED LIVING
      </span>

      {/* Hover overlay */}
      <div className="about-nineth-overlay" aria-hidden="true">
        <span className="about-nineth-instagram-button">
          <InstagramIcon size={24} />
        </span>

        <span className="about-nineth-overlay-text">VIEW ON INSTAGRAM</span>
      </div>
    </div>
  </a>
);

/* =========================================
   ABOUT NINETH COMPONENT
========================================= */

const AboutNineth = () => {
  return (
    <section className="about-nineth">
      {/* Decorative background */}
      <div className="about-nineth-pattern" aria-hidden="true"></div>
      <span
        className="about-nineth-glow about-nineth-glow--teal"
        aria-hidden="true"
      ></span>
      <span
        className="about-nineth-glow about-nineth-glow--gold"
        aria-hidden="true"
      ></span>

      {/* =====================================
          HEADER
      ===================================== */}

      <div className="about-nineth-heading">
        <span className="about-nineth-eyebrow">
          <span className="about-nineth-eyebrow-dot" aria-hidden="true"></span>
          OUR LIFESTYLE
        </span>

        <a
          href={INSTAGRAM_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="about-nineth-title"
        >
          <span>Follow Instagram</span>

          <span className="about-nineth-title-icon">
            <InstagramIcon size={22} />
          </span>
        </a>

        <span className="about-nineth-title-line" aria-hidden="true"></span>

        <p className="about-nineth-subtitle">
          Discover our world of beautiful spaces and timeless luxury.
        </p>
      </div>

      {/* =====================================
          INFINITE GALLERY
      ===================================== */}

      <div className="about-nineth-gallery" aria-label="Instagram gallery">
        <div className="about-nineth-track">
          {/* First group */}
          <div className="about-nineth-group">
            {galleryImages.map((item) => (
              <GalleryCard key={item.id} item={item} />
            ))}
          </div>

          {/* Duplicate group for a seamless loop */}
          <div className="about-nineth-group" aria-hidden="true">
            {galleryImages.map((item) => (
              <GalleryCard key={`dup-${item.id}`} item={item} hidden />
            ))}
          </div>
        </div>
      </div>

      {/* =====================================
          BOTTOM DETAIL
      ===================================== */}

      <div className="about-nineth-bottom">
        <span className="about-nineth-bottom-line" />

        <span className="about-nineth-bottom-text">
          INSPIRED BY BEAUTIFUL LIVING
        </span>

        <span className="about-nineth-bottom-line" />
      </div>
    </section>
  );
};

export default AboutNineth;