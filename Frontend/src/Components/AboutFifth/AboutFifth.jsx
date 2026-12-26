import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE, resolveMediaUrl } from "../../config/api";
import { roomSlug } from "../../utils/roomUtils";
import "./AboutFifth.css";

const formatTime12h = (timeStr = "") => {
  if (!timeStr) return "—";
  const match = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return timeStr;
  let hours = Number(match[1]);
  const minutes = match[2];
  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, "0")}:${minutes} ${period}`;
};

/* Small line icons for the room details */

const SizeIcon = () => (
  <svg viewBox="0 0 24 24" className="about-fifth__detail-icon" aria-hidden="true">
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
);

const BedIcon = () => (
  <svg viewBox="0 0 24 24" className="about-fifth__detail-icon" aria-hidden="true">
    <path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5" />
    <circle cx="7" cy="11" r="1.6" />
  </svg>
);

const GuestIcon = () => (
  <svg viewBox="0 0 24 24" className="about-fifth__detail-icon" aria-hidden="true">
    <circle cx="9" cy="8" r="3.2" />
    <path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6M16 5.2a3.2 3.2 0 0 1 0 5.6M18 14.4c1.8.8 3 2.7 3 5.6" />
  </svg>
);

const AboutFifth = () => {
  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  const [featuredRooms, setFeaturedRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchFeaturedRooms = async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `${API_BASE}/api/rooms?status=Active&featured=true`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (!cancelled && res.ok && Array.isArray(data.rooms)) {
          setFeaturedRooms(
            data.rooms.filter(
              (room) => room.status === "Active" && Boolean(room.featured)
            )
          );
        } else if (!cancelled) {
          setFeaturedRooms([]);
        }
      } catch {
        if (!cancelled) setFeaturedRooms([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchFeaturedRooms();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      className={`about-fifth ${isVisible ? "about-fifth--visible" : ""}`}
      ref={sectionRef}
    >
      <div className="about-fifth__container">
        {/* SECTION HEADING */}
        <div className="about-fifth__heading">
          <div className="about-fifth__ornament">
            <span></span>
            <span className="about-fifth__ornament-icon">✧</span>
            <span></span>
          </div>

          <span className="about-fifth__eyebrow">LUXURY COMFORT</span>

          <h2>
            Featured rooms <span>&amp;</span> suites
          </h2>

          <p>
            Discover exceptional comfort, timeless elegance and
            thoughtfully designed spaces for an unforgettable stay.
          </p>
        </div>

        {/* ROOM CARDS */}
        {loading ? (
          <p style={{ textAlign: "center", color: "#64748b", padding: "24px 0" }}>
            Loading featured rooms...
          </p>
        ) : featuredRooms.length === 0 ? (
          <p style={{ textAlign: "center", color: "#64748b", padding: "24px 0" }}>
            No featured rooms available right now.
          </p>
        ) : (
          <div className="about-fifth__grid">
            {featuredRooms.map((room, index) => {
              const imgPath = room.image || room.images?.[0] || "";
              const imgSrc = resolveMediaUrl(imgPath);
              const finalPrice =
                room.finalPrice !== undefined
                  ? room.finalPrice
                  : Math.max(0, Number(room.price || 0) - Number(room.discountPrice || 0));

              return (
                <article
                  className="about-fifth__card"
                  key={room._id}
                  style={{ "--card-index": index }}
                >
                  {/* ROOM IMAGE */}
                  <div className="about-fifth__image-wrap">
                    {imgSrc && (
                      <img
                        src={imgSrc}
                        alt={room.title}
                        className="about-fifth__image"
                        loading="lazy"
                      />
                    )}
                    <span className="about-fifth__image-tint"></span>
                  </div>

                  <span className="about-fifth__tag">Luxury Stay</span>

                  {/* INFORMATION PANEL */}
                  <div className="about-fifth__content">
                    <span
                      className="about-fifth__stars"
                      role="img"
                      aria-label="5 out of 5 stars"
                    >
                      ★★★★★
                    </span>

                    <h3>{room.title}</h3>

                    {/* ROOM DETAILS */}
                    <div className="about-fifth__details">
                      <span>
                        <SizeIcon />
                        In: {formatTime12h(room.checkIn)}
                      </span>

                      <span>
                        <BedIcon />
                        {(room.amenities || []).length} Amenities
                      </span>

                      <span>
                        <GuestIcon />
                        Max {room.maxPersons || 2} Guests
                      </span>
                    </div>

                    {/* PRICE + BUTTON */}
                    <div className="about-fifth__card-bottom">
                      <div className="about-fifth__price">
                        <strong>
                          ₹{Number(finalPrice || 0).toLocaleString("en-IN")}
                        </strong>
                        <small>/ NIGHT</small>
                      </div>

                      <Link
                        to={`/rooms/${roomSlug(room.title)}`}
                        state={{ room }}
                        className="about-fifth__button"
                        aria-label={`View details of ${room.title}`}
                      >
                        <span className="about-fifth__button-text">
                          VIEW DETAILS
                        </span>
                        <span className="about-fifth__arrow">→</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default AboutFifth;
