import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  Users,
  BedDouble,
  Clock,
  ArrowRight,
  Sparkles,
  Tag,
  Images,
} from "lucide-react";
import { API_BASE } from "../../config/api";
import { roomSlug, stripHtml, formatTime12h } from "../../utils/roomUtils";
import "./RoomandSuitsSecond.css";

const ROOMS_PER_PAGE = 9;

const RoomandSuitsSecond = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const filtersRef = useRef(null);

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
          setRooms(data.rooms);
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

  const totalPages = Math.ceil(rooms.length / ROOMS_PER_PAGE);

  const currentRooms = rooms.slice(
    (currentPage - 1) * ROOMS_PER_PAGE,
    currentPage * ROOMS_PER_PAGE
  );

  const goToPage = (page) => {
    setCurrentPage(page);
    filtersRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="RoomandSuitsSecond">
      <div className="RoomandSuitsSecond-container" ref={filtersRef}>
        {/* SECTION HEADING */}
        <div className="RoomandSuitsSecond-heading">
          <span className="RoomandSuitsSecond-headingDecoration">
            ───── ❧ ─────
          </span>
          <span className="RoomandSuitsSecond-subtitle">LUXURY COMFORT</span>
          <h2>Featured Rooms &amp; Suites</h2>
          <p className="RoomandSuitsSecond-lead">
            Explore our thoughtfully designed rooms with transparent pricing,
            modern amenities, and warm hospitality in Puri.
          </p>
        </div>

        {/* ROOM GRID */}
        {loading ? (
          <div className="RoomandSuitsSecond-empty">Loading rooms...</div>
        ) : rooms.length === 0 ? (
          <div className="RoomandSuitsSecond-empty">
            No rooms available at the moment.
          </div>
        ) : (
          <div className="RoomandSuitsSecond-grid">
            {currentRooms.map((room) => {
              const finalPrice = Number(
                room.finalPrice ??
                  Math.max(0, Number(room.price || 0) - Number(room.discountPrice || 0))
              );
              const originalPrice = Number(room.price || 0);
              const discount = Number(room.discountPrice || 0);
              const allImgs = Array.from(
                new Set(
                  [
                    ...(Array.isArray(room.images) ? room.images : []),
                    ...(room.image ? [room.image] : []),
                  ].filter(Boolean)
                )
              );
              const coverUrl = allImgs[0] ? `${API_BASE}${allImgs[0]}` : "";
              const slug = roomSlug(room.title);
              const detailUrl = `/rooms/${slug}`;
              const amenities = Array.isArray(room.amenities) ? room.amenities : [];

              return (
                <Link
                  to={detailUrl}
                  state={{ room }}
                  className="RoomandSuitsSecond-card"
                  key={room._id}
                >
                  <div className="RoomandSuitsSecond-media">
                    {coverUrl ? (
                      <img
                        src={coverUrl}
                        alt={room.title}
                        className="RoomandSuitsSecond-image"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="RoomandSuitsSecond-noImage">No Image</div>
                    )}

                    <div className="RoomandSuitsSecond-badges">
                      {room.featured && (
                        <span className="RoomandSuitsSecond-badge is-featured">
                          <Sparkles size={12} /> Featured
                        </span>
                      )}
                      {room.isOffer && (
                        <span className="RoomandSuitsSecond-badge is-offer">
                          <Tag size={12} /> Special Offer
                        </span>
                      )}
                    </div>

                    {allImgs.length > 1 && (
                      <span className="RoomandSuitsSecond-photoCount">
                        <Images size={13} /> {allImgs.length} Photos
                      </span>
                    )}
                  </div>

                  <div className="RoomandSuitsSecond-body">
                    <div className="RoomandSuitsSecond-titleRow">
                      <h3>{room.title}</h3>
                      <span className="RoomandSuitsSecond-stars">★★★★★</span>
                    </div>

                    <p className="RoomandSuitsSecond-location">
                      <MapPin size={14} />
                      <span>{room.location || "SriKshetra Residency, Puri"}</span>
                    </p>

                    <p className="RoomandSuitsSecond-desc">
                      {stripHtml(room.description) ||
                        "Comfortable stay with modern guest house amenities."}
                    </p>

                    <div className="RoomandSuitsSecond-metaRow">
                      <span>
                        <BedDouble size={14} /> {room.totalRooms || 1}{" "}
                        {(room.totalRooms || 1) === 1 ? "Room" : "Rooms"}
                      </span>
                      <span>
                        <Users size={14} /> Max {room.maxPersons || 2} Guests
                      </span>
                      <span>
                        <Clock size={14} /> In: {formatTime12h(room.checkIn)}
                      </span>
                    </div>

                    {amenities.length > 0 && (
                      <div className="RoomandSuitsSecond-amenities">
                        {amenities.slice(0, 3).map((item) => (
                          <span key={item}>{item}</span>
                        ))}
                        {amenities.length > 3 && (
                          <span className="is-more">
                            +{amenities.length - 3} more
                          </span>
                        )}
                      </div>
                    )}

                    <div className="RoomandSuitsSecond-footer">
                      <div className="RoomandSuitsSecond-priceBox">
                        <div className="RoomandSuitsSecond-priceMain">
                          <strong>
                            ₹{finalPrice.toLocaleString("en-IN")}
                          </strong>
                          <span>/ night</span>
                        </div>
                        {discount > 0 && originalPrice > finalPrice && (
                          <div className="RoomandSuitsSecond-priceSub">
                            <del>₹{originalPrice.toLocaleString("en-IN")}</del>
                            <span>Save ₹{discount.toLocaleString("en-IN")}</span>
                          </div>
                        )}
                      </div>

                      <span className="RoomandSuitsSecond-cta">
                        View Details <ArrowRight size={15} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="RoomandSuitsSecond-pagination">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                className={currentPage === page ? "is-active" : ""}
                onClick={() => goToPage(page)}
              >
                {page}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default RoomandSuitsSecond;
