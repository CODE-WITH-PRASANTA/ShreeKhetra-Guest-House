import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE, resolveMediaUrl } from "../../config/api";
import "./Offers.css";

const stripHtml = (html = "") =>
  String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const formatTime12h = (timeStr = "") => {
  if (!timeStr) return "";
  const match = String(timeStr).trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return timeStr;
  let hours = Number(match[1]);
  const minutes = match[2];
  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, "0")}:${minutes} ${period}`;
};

const Offers = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchOfferRooms = async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `${API_BASE}/api/rooms?status=Active&isOffer=true`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (!cancelled && res.ok && Array.isArray(data.rooms)) {
          setOffers(
            data.rooms.filter(
              (room) => room.status === "Active" && Boolean(room.isOffer)
            )
          );
        } else if (!cancelled) {
          setOffers([]);
        }
      } catch {
        if (!cancelled) setOffers([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchOfferRooms();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="Offers-section">
      <div className="Offers-container">
        {/* OFFERS LIST */}
        <div className="Offers-list">
          {loading ? (
            <p style={{ textAlign: "center", color: "#64748b", padding: "32px 0" }}>
              Loading special offers...
            </p>
          ) : offers.length === 0 ? (
            <p style={{ textAlign: "center", color: "#64748b", padding: "32px 0" }}>
              No active offers available right now.
            </p>
          ) : (
            offers.map((room, index) => {
              const imgPath = room.image || room.images?.[0] || "";
              const imgSrc = resolveMediaUrl(imgPath);
              const finalPrice =
                room.finalPrice !== undefined
                  ? room.finalPrice
                  : Math.max(0, Number(room.price || 0) - Number(room.discountPrice || 0));
              const discount = Number(room.discountPrice || 0);
              const checkInText = room.checkIn ? formatTime12h(room.checkIn) : "";
              const subMeta =
                discount > 0
                  ? `Save ₹${discount.toLocaleString("en-IN")}`
                  : checkInText
                    ? `Check-In: ${checkInText}`
                    : room.location || "Special Deal";

              return (
                <article
                  className={`Offers-card ${
                    index % 2 !== 0 ? "Offers-card-reverse" : ""
                  }`}
                  key={room._id}
                >
                  {/* IMAGE */}
                  <div className="Offers-image-box">
                    {imgSrc && (
                      <img
                        src={imgSrc}
                        alt={room.title}
                        className="Offers-image"
                        loading="lazy"
                      />
                    )}

                    <div className="Offers-image-overlay"></div>

                    <span className="Offers-image-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {/* CONTENT */}
                  <div className="Offers-content">
                    <h3 className="Offers-title">{room.title}</h3>

                    <div className="Offers-title-line"></div>

                    {/* RATING */}
                    <div className="Offers-rating">
                      <div
                        className="Offers-stars"
                        aria-label="5 out of 5 stars"
                      >
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i}>★</span>
                        ))}
                      </div>

                      <span className="Offers-review">
                        {room.maxPersons
                          ? `Up to ${room.maxPersons} Guests`
                          : "Special Offer"}
                      </span>
                    </div>

                    {/* DESCRIPTION */}
                    <p className="Offers-description">
                      {stripHtml(room.description)}
                    </p>

                    {/* BOTTOM DETAILS */}
                    <div className="Offers-footer">
                      <div className="Offers-price-details">
                        <span className="Offers-price">
                          ₹{Number(finalPrice || 0).toLocaleString("en-IN")}
                        </span>

                        <span className="Offers-expiry">{subMeta}</span>
                      </div>

                      <Link
                        to="/offer-details"
                        state={{ room }}
                        className="Offers-button"
                        aria-label={`View offer: ${room.title}`}
                      >
                        <span>VIEW OFFER</span>
                        <span className="Offers-button-arrow">→</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};

export default Offers;
