import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE, resolveMediaUrl } from "../../config/api";
import { roomSlug } from "../../utils/roomUtils";
import "./HomepageThrd.css";

// ==========================================
// ROOM CARD COMPONENT
// ==========================================

const RoomCard = ({ room }) => {
  const imgPath = room.image || room.images?.[0] || "";
  const imgSrc = resolveMediaUrl(imgPath);
  const displayPrice =
    room.finalPrice !== undefined
      ? room.finalPrice
      : Math.max(0, Number(room.price || 0) - Number(room.discountPrice || 0));

  const features =
    Array.isArray(room.amenities) && room.amenities.length > 0
      ? room.amenities.slice(0, 4)
      : [
          `Max ${room.maxPersons || 2} Guests · Family Stay`,
          room.checkIn ? `Check-In: ${room.checkIn}` : "Near Jagannath Temple",
          room.location || "Puri Sea Beach & Guest House",
          "Low Price & Verified Stay",
        ];

  return (
    <article className="room-card">
      {/* Room Image */}
      <div className="room-image-wrapper">
        {imgSrc && (
          <img
            src={imgSrc}
            alt={`${room.title} - Best guest house in Puri near Jagannath Temple and sea beach`}
            className="room-image"
            loading="lazy"
          />
        )}

        <div className="room-image-overlay"></div>

        <span className="room-image-tag">
          {room.featured ? "Best Guest House in Puri" : "Family & Temple Stay"}
        </span>

        {/* Price badge on the image */}
        <div className="room-price-badge">
          <span className="price-amount">
            ₹{Number(displayPrice || 0).toLocaleString("en-IN")}
          </span>
          <span className="price-duration">/ night</span>
        </div>

        <Link
          to={`/rooms/${roomSlug(room.title)}`}
          state={{ room }}
          className="room-image-link"
        >
          View Room <span>↗</span>
        </Link>
      </div>

      {/* Room Details */}
      <div className="room-details">
        <div className="room-title-row">
          <h3 className="room-name">{room.title}</h3>
          <div className="room-rating">★★★★★</div>
        </div>

        <div className="room-divider"></div>

        {/* Facilities */}
        <div className="room-facilities">
          {features.map((feature, index) => (
            <div className="room-facility" key={index}>
              <span className="facility-icon">✧</span>
              <span>{feature}</span>
            </div>
          ))}
        </div>

        <Link
          to={`/rooms/${roomSlug(room.title)}`}
          state={{ room }}
          className="room-book-button"
        >
          <span>Book Now</span>
          <span className="room-book-arrow">→</span>
        </Link>
      </div>
    </article>
  );
};

// ==========================================
// MAIN HOMEPAGE COMPONENT
// ==========================================

const HomepageThrd = () => {
  const [visible, setVisible] = useState(false);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const sectionRef = useRef(null);

  // Scroll reveal animation
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    const current = sectionRef.current;
    if (current) observer.observe(current);

    return () => observer.disconnect();
  }, []);

  // Fetch active rooms from database
  useEffect(() => {
    let cancelled = false;

    const fetchRooms = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/api/rooms?status=Active`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (!cancelled && res.ok && Array.isArray(data.rooms)) {
          setRooms(data.rooms.slice(0, 8));
        } else if (!cancelled) {
          setRooms([]);
        }
      } catch {
        if (!cancelled) setRooms([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchRooms();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section
      className={`homepage-rooms ${visible ? "rooms-visible" : ""}`}
      ref={sectionRef}
    >
      {/* Heading */}
      <div className="rooms-heading">
        <div className="rooms-ornament">
          <span></span>
          <div>❧</div>
          <span></span>
        </div>

        <span className="rooms-subtitle">
          BEST GUEST HOUSE IN PURI · NEAR JAGANNATH TEMPLE &amp; SEA BEACH
        </span>

        <h2>Choose Your Rooms &amp; Family Stays in Puri</h2>

        <p>
          Discover low-price Puri guest house options, stays under 1000 near the
          sea beach, family rooms near Puri beach, and top or luxury stays for
          easy guest house booking in Puri.
        </p>
      </div>

      {loading ? (
        <p className="rooms-status">Loading Puri rooms...</p>
      ) : rooms.length === 0 ? (
        <p className="rooms-status">No rooms available right now.</p>
      ) : (
        <div className="rooms-grid">
          {rooms.map((room, index) => (
            <div
              className="room-card-entrance"
              key={room._id}
              style={{
                transitionDelay: `${(index % 4) * 0.1 + Math.floor(index / 4) * 0.15}s`,
              }}
            >
              <RoomCard room={room} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default HomepageThrd;