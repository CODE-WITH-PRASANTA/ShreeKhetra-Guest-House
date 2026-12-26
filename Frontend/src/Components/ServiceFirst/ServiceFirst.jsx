import React, { useEffect, useRef, useState } from "react";
import "./ServiceFirst.css";

const HOME_ABOUT_1 =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/jagannath-3.webp";
const HOME_ABOUT_2 =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/jagannath-2.webp";
const SERVICE_IMAGE =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/image-2.webp";

/* =========================================
   FACILITY ICONS
========================================= */

const FacilityIcon = ({ type }) => {
  const common = {
    width: 44,
    height: 44,
    viewBox: "0 0 64 64",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  switch (type) {
    case "air":
      return (
        <svg {...common}>
          <rect x="8" y="12" width="48" height="25" rx="4" />
          <path d="M14 29h36M20 44c0 5-2 8-6 11M29 44v12M38 44v12M47 44c0 5 2 8 6 11" />
          <circle cx="45" cy="20" r="1" fill="currentColor" />
          <circle cx="50" cy="20" r="1" fill="currentColor" />
        </svg>
      );

    case "wifi":
      return (
        <svg {...common}>
          <rect x="5" y="38" width="54" height="16" rx="4" />
          <path d="M12 38V10h4l2 28M48 38V10h4l2 28M24 20c5-5 11-5 16 0M20 26c7-7 17-7 24 0M27 32c3-3 7-3 10 0M13 46h3M22 46h3M31 46h3M40 46h3" />
        </svg>
      );

    case "lock":
      return (
        <svg {...common}>
          <rect x="9" y="8" width="39" height="48" rx="4" />
          <path d="M20 17h4v4h-4zM30 17h4v4h-4zM40 17h2v4h-2zM20 27h4v4h-4zM30 27h4v4h-4zM40 27h2v4h-2zM20 37h4v4h-4zM30 37h4v4h-4zM40 37h2v4h-2zM24 49h28" />
          <path d="M49 20c4-4 8-4 12 0M52 25c2-2 4-2 6 0" />
        </svg>
      );

    case "gym":
      return (
        <svg {...common}>
          <path d="M9 48h44M14 48l5-9h25l6 9M22 39l14-29M36 10l5 2-5 8M18 39l-3-4M42 39l-4-3M9 48c-3 0-5 2-5 5s2 5 5 5h45c3 0 5-2 5-5s-2-5-5-5" />
        </svg>
      );

    case "food":
      return (
        <svg {...common}>
          <circle cx="32" cy="34" r="17" />
          <circle cx="32" cy="34" r="12" />
          <path d="M9 9v18M5 9v9M13 9v9M9 27v28M54 9c-5 5-6 12-6 18v7h8V9h-2zM56 34v21" />
        </svg>
      );

    case "pool":
      return (
        <svg {...common}>
          <path d="M9 27h46M14 27V17a9 9 0 0118 0v10M34 27V17a9 9 0 0118 0v10" />
          <path d="M20 27V18M26 27V18M40 27V18M46 27V18M7 38c5-4 9 4 14 0s9 4 14 0 9 4 14 0 7 2 8 0M7 47c5-4 9 4 14 0s9 4 14 0 9 4 14 0 7 2 8 0M7 56c5-4 9 4 14 0s9 4 14 0 9 4 14 0 7 2 8 0" />
        </svg>
      );

    default:
      return null;
  }
};

/* =========================================
   FACILITY OVERVIEW DATA
========================================= */

const facilities = [
  {
    icon: "air",
    title: "Temple & Beach Access",
    subtitle: "Guest house in Puri near Jagannath Temple & Puri Beach",
  },
  {
    icon: "wifi",
    title: "Low Price & Under 1000",
    subtitle: "Puri guest house low price & hotel under 1000",
  },
  {
    icon: "lock",
    title: "Family-Friendly Stays",
    subtitle: "Puri hotels near beach low price for family",
  },
  {
    icon: "gym",
    title: "Easy Puri Booking",
    subtitle: "Book your Puri guest house online with ease",
  },
  {
    icon: "food",
    title: "Clean & Hygienic Rooms",
    subtitle: "Clean and hygienic rooms for a peaceful stay",
  },
  {
    icon: "pool",
    title: "Top & Luxury Comfort",
    subtitle: "Top & luxury hotels in Puri near sea beach",
  },
];

/* =========================================
   DETAILED FACILITY DATA
========================================= */

const detailedFacilities = [
  {
    number: "01",
    category: "ROOMS NEAR JAGANNATH TEMPLE",
    title: "Experience a Peaceful and Affordable Stay Near Jagannath Temple",
    description:
      "Plan your spiritual journey to Jagannath Dham at our guest house, trusted among choices for the best guest house in Puri. Enjoy affordable rooms near Jagannath Temple, a peaceful stay in Jagannath Dham, and budget options for pilgrims and families.",
    image: HOME_ABOUT_1,
    imageAlt:
      "Affordable rooms near Jagannath Temple and best guest house in Puri",
    features: [
      "Affordable rooms near Jagannath Temple & Jagannath Dham",
      "Puri guest house low price & hotel near sea beach under 1000",
      "Clean and hygienic rooms for a peaceful stay",
      "Simple and direct guest house booking in Puri",
    ],
    imagePosition: "left",
    tag: "PEACEFUL & AFFORDABLE",
  },
  {
    number: "02",
    category: "FAMILY GUEST HOUSE PURI",
    title: "Your Perfect Family Guest House in the Heart of Puri",
    description:
      "A best budget guest house in Puri for families and a family-friendly guest house in Puri, Odisha. Choose from Puri hotels near beach low price for family, Puri hotels near beach for family, and affordable accommodation for group travellers.",
    image: HOME_ABOUT_2,
    imageAlt:
      "Family-friendly guest house in Puri Odisha and Puri hotels near beach for family",
    features: [
      "Best budget guest house in Puri for families",
      "Puri hotels near beach low price for family & group stay Puri",
      "Comfortable stay near Puri Sea Beach & popular destinations",
      "Welcoming care for families, elders, and pilgrims",
    ],
    imagePosition: "right",
    tag: "FAMILY & GROUP READY",
  },
  {
    number: "03",
    category: "PURI GUEST HOUSE BOOKING",
    title: "Enjoy Comfort, Convenience and Hospitality in Puri",
    description:
      "Book your budget-friendly accommodation in Puri today and explore top hotels in Puri near sea beach, luxury hotels in Puri near sea beach, and famous tourist attractions near our guest house with effortless online guest house booking in Puri.",
    image: SERVICE_IMAGE,
    imageAlt:
      "Top and luxury hotels in Puri near sea beach and tourist attractions near Puri Beach",
    features: [
      "Book your Puri guest house online with instant clarity",
      "Top hotels in Puri near sea beach & luxury sea beach comfort",
      "Stay close to Jagannath Temple, Puri Beach & attractions",
      "Dedicated guest support throughout your Puri trip",
    ],
    imagePosition: "left",
    tag: "COMFORT & CONVENIENCE",
  },
];

/* =========================================
   MAIN COMPONENT
========================================= */

const ServiceFirst = () => {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = sectionRef.current;

    if (!element) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      className={`service-first ${visible ? "service-first--visible" : ""}`}
      ref={sectionRef}
    >
      {/* =================================
          FACILITIES OVERVIEW
      ================================= */}

      <div className="service-first__overview">
        <div className="service-first__heading">
          <div className="service-first__ornament">
            <span />
            <span className="service-first__ornament-symbol">❧</span>
            <span />
          </div>

          <p className="service-first__eyebrow">
            BEST GUEST HOUSE IN PURI · ACCOMMODATION IN PURI
          </p>

          <h2>
            Welcome to Your Comfortable Stay
            <br />
            <span>in Puri, Odisha</span>
          </h2>

          <p className="service-first__intro">
            Stay close to Jagannath Temple, Puri Beach, and popular
            destinations—and explore our guest house rooms, facilities, and
            memories across Puri, Odisha.
          </p>
        </div>

        <div className="service-first__facility-grid">
          {facilities.map((item, index) => (
            <div
              className="service-first__facility-card"
              key={item.title}
              style={{ "--card-delay": `${index * 90}ms` }}
            >
              <div className="service-first__facility-icon">
                <FacilityIcon type={item.icon} />
              </div>

              <div className="service-first__facility-line">
                <span />
              </div>

              <h3>{item.title}</h3>

              <p>{item.subtitle}</p>

              <div className="service-first__card-bottom">
                <span>PURI GUEST HOUSE</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* =================================
          DETAILED FACILITIES
      ================================= */}

      <div className="service-first__details">
        <div className="service-first__details-heading">
          <span>EXPLORE THE FAMOUS TOURIST ATTRACTIONS NEAR OUR GUEST HOUSE</span>

          <h2>
            Book Your Budget-Friendly Accommodation
            <br />
            <em>in Puri Today.</em>
          </h2>

          <p>
            Stay close to Jagannath Temple, Puri Beach, and popular
            destinations—with clean rooms in Puri for families, pilgrims, and
            group travellers.
          </p>

          <div className="service-first__heading-line" />
        </div>

        {detailedFacilities.map((item, index) => (
          <article
            className={`service-first__detail-row ${
              item.imagePosition === "right"
                ? "service-first__detail-row--reverse"
                : ""
            }`}
            key={item.number}
            style={{ "--row-delay": `${index * 130}ms` }}
          >
            {/* IMAGE */}

            <div className="service-first__image-wrap">
              <div className="service-first__image">
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  loading="lazy"
                />

                <div className="service-first__image-overlay" />

                <div className="service-first__image-caption">
                  <span>PURI, ODISHA · TEMPLE &amp; SEA BEACH</span>
                  <span>{item.number} / 03</span>
                </div>
              </div>

              <div className="service-first__image-decoration" />
            </div>

            {/* CONTENT */}

            <div className="service-first__detail-content">
              <div className="service-first__number">{item.number}</div>

              <div className="service-first__detail-top">
                <span className="service-first__category">{item.category}</span>

                <span className="service-first__category-line" />
              </div>

              <div className="service-first__detail-title">
                <span className="service-first__small-label">
                  HIGHLIGHT {item.number}
                </span>

                <h3>{item.title}</h3>
              </div>

              <div className="service-first__vertical-divider">
                <span />
              </div>

              <p className="service-first__description">{item.description}</p>

              <div className="service-first__features">
                {item.features.map((feature, featureIndex) => (
                  <div className="service-first__feature" key={featureIndex}>
                    <span className="service-first__feature-check">✓</span>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <div className="service-first__detail-bottom">
                <span className="service-first__detail-tag">{item.tag}</span>

                <a
                  href="/rooms"
                  className="service-first__arrow-button"
                  aria-label={`Book stay for ${item.category}`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default ServiceFirst;