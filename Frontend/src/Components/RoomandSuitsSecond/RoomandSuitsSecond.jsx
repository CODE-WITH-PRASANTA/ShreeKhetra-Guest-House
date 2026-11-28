import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE } from "../../config/api";
import "./RoomandSuitsSecond.css";

/* ==========================================
   SMALL SVG ICONS
========================================== */

const Icon = ({ name, size = 16 }) => {
  const paths = {
    area: (
      <>
        <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
      </>
    ),
    bed: (
      <>
        <path d="M3 5v14M3 16h18v3M3 11h18v5M7 11V8h5a3 3 0 0 1 3 3" />
        <path d="M15 11h3a3 3 0 0 1 3 3" />
      </>
    ),
    bath: (
      <>
        <path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3z" />
        <path d="M6 12V6a2 2 0 0 1 2-2h1M7 19l-1 2M17 19l1 2" />
      </>
    ),
    arrow: <path d="M7 17 17 7M8 7h9v9" />,
    plus: <path d="M12 5v14M5 12h14" />,
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
};

/* ==========================================
   COMPONENT
========================================== */

const ROOMS_PER_PAGE = 8;

const RoomandSuitsSecond = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [openId, setOpenId] = useState(null);
  const filtersRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const fetchRooms = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/rooms?status=Active`);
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
    setOpenId(null);
    filtersRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCardClick = (event, id) => {
    if (!window.matchMedia("(hover: none)").matches) return;
    if (event.target.closest("a")) return;
    setOpenId((prev) => (prev === id ? null : id));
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
          <h2>Featured Rooms &amp; Suits</h2>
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
              const displayPrice = Number(
                room.finalPrice ?? room.price ?? 0
              ).toLocaleString("en-IN");
              const imageUrl = room.image ? `${API_BASE}${room.image}` : "";

              return (
                <article
                  className={`RoomandSuitsSecond-card ${
                    openId === room._id ? "is-open" : ""
                  }`}
                  key={room._id}
                  onClick={(e) => handleCardClick(e, room._id)}
                >
                  {imageUrl && (
                    <img
                      src={imageUrl}
                      alt={room.title}
                      className="RoomandSuitsSecond-image"
                      loading="lazy"
                      decoding="async"
                    />
                  )}

                  <div className="RoomandSuitsSecond-overlay" />

                  {/* TOP BADGES */}
                  <div className="RoomandSuitsSecond-top">
                    <span className="RoomandSuitsSecond-category">
                      {room.location || "ShreeKhetra Guest House"}
                    </span>
                    <span
                      className="RoomandSuitsSecond-rating"
                      aria-label="5 out of 5 stars"
                    >
                      ★★★★★
                    </span>
                  </div>

                  {/* INFORMATION PANEL */}
                  <div className="RoomandSuitsSecond-info">
                    <div className="RoomandSuitsSecond-headline">
                      <div className="RoomandSuitsSecond-headlineText">
                        <h3 className="RoomandSuitsSecond-title">
                          {room.title}
                        </h3>

                        <div className="RoomandSuitsSecond-price">
                          <span className="RoomandSuitsSecond-priceLabel">
                            From
                          </span>
                          <span className="RoomandSuitsSecond-priceValue">
                            ₹{displayPrice}
                          </span>
                          <span className="RoomandSuitsSecond-pricePeriod">
                            / Per Night
                          </span>
                        </div>
                      </div>

                      <span
                        className="RoomandSuitsSecond-toggle"
                        aria-hidden="true"
                      >
                        <Icon name="plus" size={15} />
                      </span>
                    </div>

                    {/* EXPANDING DETAILS */}
                    <div className="RoomandSuitsSecond-details">
                      <div className="RoomandSuitsSecond-detailsInner">
                        <p className="RoomandSuitsSecond-description">
                          {room.description}
                        </p>

                        <div className="RoomandSuitsSecond-amenities">
                          {(room.amenities || []).map((feature) => (
                            <span key={feature}>{feature}</span>
                          ))}
                        </div>

                        <Link
                          to="/contact"
                          className="RoomandSuitsSecond-button"
                          aria-label={`Book or enquire about ${room.title}`}
                        >
                          <span>ENQUIRE NOW</span>
                          <span className="RoomandSuitsSecond-arrow">
                            <Icon name="arrow" size={17} />
                          </span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* PAGINATION */}
        {totalPages > 1 && (
          <nav
            className="RoomandSuitsSecond-pagination"
            aria-label="Room pages"
          >
            <button
              type="button"
              className="RoomandSuitsSecond-pageArrow"
              onClick={() => goToPage(Math.max(currentPage - 1, 1))}
              disabled={currentPage === 1}
              aria-label="Previous page"
            >
              ‹
            </button>

            <div className="RoomandSuitsSecond-pageNumbers">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    type="button"
                    key={page}
                    className={`RoomandSuitsSecond-pageNumber ${
                      currentPage === page ? "is-active" : ""
                    }`}
                    onClick={() => goToPage(page)}
                    aria-current={currentPage === page ? "page" : undefined}
                  >
                    {page}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              className="RoomandSuitsSecond-pageArrow"
              onClick={() => goToPage(Math.min(currentPage + 1, totalPages))}
              disabled={currentPage === totalPages}
              aria-label="Next page"
            >
              ›
            </button>
          </nav>
        )}
      </div>
    </section>
  );
};

export default RoomandSuitsSecond;
