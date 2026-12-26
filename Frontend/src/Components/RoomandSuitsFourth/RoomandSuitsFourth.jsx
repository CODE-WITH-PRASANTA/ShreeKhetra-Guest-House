import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./RoomandSuitsFourth.css";

const ROOM_SHOWCASE_IMG =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/home-4.webp";

const FeatureIcon = ({ type }) => {
  const common = {
    width: 48,
    height: 48,
    viewBox: "0 0 64 64",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  switch (type) {
    case "traveller":
      return (
        <svg {...common}>
          <path d="M10 46V26a6 6 0 0 1 6-6h32a6 6 0 0 1 6 6v20" />
          <path d="M6 46h52" />
          <path d="M12 46v6M52 46v6" />
          <rect x="16" y="25" width="13" height="8" rx="2" />
          <rect x="35" y="25" width="13" height="8" rx="2" />
          <path d="M10 36h44" />
        </svg>
      );

    case "budget":
      return (
        <svg {...common}>
          <path d="M14 52h36" />
          <path d="M22 52V20l10-8 10 8v32" />
          <path d="M14 52V32h8M42 32h8v20" />
          <path d="M29 28h6M29 36h6" />
          <path d="M28 52v-9a4 4 0 0 1 8 0v9" />
        </svg>
      );

    case "family":
      return (
        <svg {...common}>
          <circle cx="22" cy="18" r="5" />
          <circle cx="42" cy="18" r="5" />
          <circle cx="32" cy="25" r="4" />
          <path d="M12 46c0-7 5-12 10-12s10 5 10 12" />
          <path d="M32 46c0-7 5-12 10-12s10 5 10 12" />
          <path d="M23 50c0-5 4-9 9-9s9 4 9 9" />
        </svg>
      );

    case "modern":
      return (
        <svg {...common}>
          <path d="M32 10l4 8 9 1-6 6 2 9-9-4-9 4 2-9-6-6 9-1 4-8z" />
          <path d="M14 44c5-3 10-3 15 0s10 3 15 0 8-3 10-1" />
          <path d="M14 51c5-3 10-3 15 0s10 3 15 0 8-3 10-1" />
        </svg>
      );

    default:
      return null;
  }
};

const roomHighlights = [
  {
    id: 1,
    type: "traveller",
    tag: "CLEAN ROOMS IN PURI",
    title: "Comfortable and Well-Maintained Rooms for Every Traveller",
    description:
      "Clean and hygienic rooms for a peaceful stay—ideal for solo guests, couples, and group travellers seeking reliable accommodation in Puri.",
    side: "left",
  },
  {
    id: 2,
    type: "budget",
    tag: "BUDGET GUEST HOUSE PURI",
    title: "Affordable Family Rooms and Budget Accommodation in Puri",
    description:
      "Best budget guest house in Puri for families with affordable rooms near Jagannath Temple and easy access to Jagannath Dham.",
    side: "right",
  },
  {
    id: 3,
    type: "family",
    tag: "FAMILY GUEST HOUSE PURI",
    title: "Find the Perfect Room for Your Family Vacation in Puri",
    description:
      "Family-friendly guest house in Puri, Odisha offering spacious bedding, warm hospitality, and a comfortable stay near Puri Sea Beach.",
    side: "left",
  },
  {
    id: 4,
    type: "modern",
    tag: "BEST GUEST HOUSE PURI",
    title: "Enjoy a Relaxing Stay with Modern Room Facilities",
    description:
      "Experience AC and non-AC comfort, spotless washrooms, high-speed Wi-Fi, and 24/7 pilgrim support when you book your Puri guest house online.",
    side: "right",
  },
];

const RoomandSuitsFourth = () => {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(section);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  const leftItems = roomHighlights.filter((item) => item.side === "left");
  const rightItems = roomHighlights.filter((item) => item.side === "right");

  const renderCard = (item, index) => (
    <article
      className={`RoomFourth__offer RoomFourth__offer--${item.side} ${
        visible ? "RoomFourth__offer--visible" : ""
      }`}
      key={item.id}
      style={{ "--offer-delay": `${index * 180}ms` }}
    >
      <div className="RoomFourth__icon">
        <FeatureIcon type={item.type} />
      </div>

      <span className="RoomFourth__tag">{item.tag}</span>
      <h3>{item.title}</h3>
      <p>{item.description}</p>
    </article>
  );

  return (
    <section
      className={`RoomFourth ${visible ? "RoomFourth--visible" : ""}`}
      ref={sectionRef}
    >
      <div className="RoomFourth__container">
        {/* SECTION HEADER */}
        <div className="RoomFourth__header">
          <div className="RoomFourth__ornament">
            <span>✦</span>
            <i></i>
            <span>❧</span>
            <i></i>
            <span>✦</span>
          </div>

          <p className="RoomFourth__subtitle">
            BEST BUDGET GUEST HOUSE IN PURI FOR FAMILIES &amp; PILGRIMS
          </p>

          <h2 className="RoomFourth__heading">
            Why Choose Our Guest House
            <br />
            for Your Puri Trip?
          </h2>

          <p className="RoomFourth__lead">
            Plan your spiritual journey to Jagannath Dham with affordable rooms
            near Jagannath Temple and a comfortable stay near Puri Sea Beach.
          </p>
        </div>

        {/* 3-COLUMN ARCHED SHOWCASE */}
        <div className="RoomFourth__content">
          <div className="RoomFourth__column RoomFourth__column--left">
            {leftItems.map((item, index) => renderCard(item, index))}
          </div>

          <div className="RoomFourth__image-wrapper">
            <div className="RoomFourth__image-frame">
              <img
                src={ROOM_SHOWCASE_IMG}
                alt="Clean and hygienic family guest house rooms in Puri near Jagannath Temple and Puri Sea Beach"
                loading="lazy"
              />
              <div className="RoomFourth__image-overlay"></div>
              <div className="RoomFourth__image-shine"></div>

              <div className="RoomFourth__image-badge">
                <span>STAY IN JAGANNATH DHAM</span>
                <strong>Near Temple &amp; Beach</strong>
              </div>
            </div>
          </div>

          <div className="RoomFourth__column RoomFourth__column--right">
            {rightItems.map((item, index) => renderCard(item, index))}
          </div>
        </div>

        {/* BOTTOM CTA BAR */}
        <div className="RoomFourth__cta">
          <Link to="/booking" className="RoomFourth__button">
            <span className="RoomFourth__btn-text">
              BOOK YOUR PURI GUEST HOUSE ONLINE
            </span>
            <span className="RoomFourth__btn-arrow">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default RoomandSuitsFourth;