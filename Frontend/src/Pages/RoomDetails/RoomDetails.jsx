import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  MapPin,
  Clock,
  Users,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Sparkles,
  Tag,
  Wifi,
  Wind,
  Tv,
  ConciergeBell,
  Car,
  Coffee,
  Flame,
  Shirt,
  Bath,
  Laptop,
  CupSoda,
  Archive,
  ShieldCheck,
  Zap,
  Sun,
  ArrowUpDown,
  Droplets,
  ArrowLeft,
  Calendar,
  Star,
  MessageSquarePlus,
  ScrollText,
  Utensils,
  IdCard,
  ShieldAlert,
  Ban,
  X,
  LogIn,
  LogOut,
  Accessibility,
  BedDouble,
} from "lucide-react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import { API_BASE, resolveMediaUrl } from "../../config/api";
import { formatTime12h } from "../../utils/roomUtils";
import "./RoomDetails.css";

const AMENITY_ICON_MAP = {
  "Air Conditioning": Wind,
  AC: Wind,
  "Free Wi-Fi": Wifi,
  WiFi: Wifi,
  "LED Smart TV": Tv,
  TV: Tv,
  "Room Service": ConciergeBell,
  "Free Parking": Car,
  Parking: Car,
  "Complimentary Breakfast": Coffee,
  Breakfast: Coffee,
  "Hot Water / Geyser": Flame,
  "Hot Water": Flame,
  "Laundry Service": Shirt,
  Laundry: Shirt,
  "Attached Bathroom": Bath,
  "Work Desk": Laptop,
  "Tea / Coffee Maker": CupSoda,
  "Wardrobe / Closet": Archive,
  "24x7 Security / CCTV": ShieldCheck,
  "Power Backup": Zap,
  "Balcony / Terrace": Sun,
  "Elevator / Lift": ArrowUpDown,
  "Daily Housekeeping": Sparkles,
  "Mineral Water": Droplets,
};

const POLICY_SECTIONS = [
  {
    key: "special",
    label: "Special Note",
    icon: Sparkles,
    items: ["Hot Water Available", "Drinking Water Available"],
  },
  {
    key: "extraBed",
    label: "Extra Bed Policy",
    icon: BedDouble,
    items: ["Extra Per Person (above 5 Year) will be chargeable Rs. 560"],
  },
  {
    key: "checkIn",
    label: "Check-In Restrictions",
    icon: ShieldAlert,
    items: [
      "Only Family Allowed.",
      "Single Person strictly not allowed.",
    ],
  },
  {
    key: "food",
    label: "Food Arrangement",
    icon: Utensils,
    items: ["Food Facility is available with an additional charge."],
  },
  {
    key: "idProof",
    label: "ID Proof Related",
    icon: IdCard,
    items: [
      "Passport, Aadhar, Driving License and Govt. ID are accepted as ID proof(s).",
    ],
  },
  {
    key: "accessibility",
    label: "Property Accessibility",
    icon: Accessibility,
    items: ["The property has an elevator for easy access. LCD TV."],
  },
  {
    key: "pets",
    label: "Pet(s) Related",
    icon: Ban,
    items: ["Pets are not allowed."],
  },
];

const CANCELLATION_RULES = [
  "Convenience fees are strictly non-refundable under all circumstances.",
  "Taxes, if applicable, shall be refunded after deduction of statutory or processing charges, if any.",
  "Once a cancellation request is submitted, the process is irreversible.",
  "Any processed refund will be credited to the user's source within 5-7 banking working days.",
  "Any assurance, confirmation, or communication through calls, messages, or emails shall not be treated as binding. The cancellation process is fully system-driven and controlled by the user dashboard.",
  "Modification requests, if permitted by the property, must be raised via email. Approval is subject to availability, accommodation policy, and applicable charges, which must be paid by the guest.",
  "Failure to check in shall be treated as a No-Show, and no refund shall be applicable, even in the event of medical emergencies reported after the check-in date.",
  "For cancellation calculation, both the request date and check-in date are not counted, so days are calculated accordingly.",
];

const CANCELLATION_TERMS = [
  "100.00% charges if cancelled between 1 and 3 days before check-in",
  "70.00% charges if cancelled between 4 and 7 days before check-in",
  "50.00% charges if cancelled between 8 and 15 days before check-in",
  "30.00% charges if cancelled between 16 and 365 days before check-in",
];

const HOW_TO_CANCEL = [
  'Go to "My Bookings" section',
  "Select your reservation",
  'Click "Cancel Booking"',
  "Refund will be processed within 5-7 business days",
];

const RoomDetails = () => {
  const { slug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const initialRoom = location.state?.room || null;

  const [room, setRoom] = useState(initialRoom);
  const [loading, setLoading] = useState(!initialRoom);
  const [notFound, setNotFound] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [policyModal, setPolicyModal] = useState(null); // "rules" | "cancel" | null
  const [activePolicyTab, setActivePolicyTab] = useState("special");

  const [bookingForm, setBookingForm] = useState(() => {
    let savedUser = null;
    try {
      const token = localStorage.getItem("userToken");
      const raw = localStorage.getItem("userProfile");
      savedUser = token && raw ? JSON.parse(raw) : null;
    } catch {
      savedUser = null;
    }
    return {
      name: savedUser?.name || "",
      phone: savedUser?.phone || "",
      email: savedUser?.email || "",
      checkIn: new Date().toISOString().slice(0, 10),
      checkOut: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      guests: 1,
    };
  });

  useEffect(() => {
    const syncLoggedInUser = () => {
      try {
        const token = localStorage.getItem("userToken");
        const raw = localStorage.getItem("userProfile");
        const u = token && raw ? JSON.parse(raw) : null;
        if (u) {
          setBookingForm((prev) => ({
            ...prev,
            name: prev.name || u.name || "",
            phone: prev.phone || u.phone || "",
            email: prev.email || u.email || "",
          }));
        }
      } catch {
        // ignore storage errors
      }
    };
    window.addEventListener("userAuthChanged", syncLoggedInUser);
    window.addEventListener("storage", syncLoggedInUser);
    return () => {
      window.removeEventListener("userAuthChanged", syncLoggedInUser);
      window.removeEventListener("storage", syncLoggedInUser);
    };
  }, []);
  const [submitting, setSubmitting] = useState(false);
  const [bookingStatus, setBookingStatus] = useState({ type: "", message: "" });

  const [roomReviews, setRoomReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({
    name: "",
    email: "",
    rating: 5,
    comment: "",
  });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewStatus, setReviewStatus] = useState({ type: "", message: "" });

  useEffect(() => {
    if (!room?._id) {
      setRoomReviews([]);
      return;
    }

    let cancelled = false;
    fetch(`${API_BASE}/api/room-reviews/room/${room._id}`, {
      cache: "no-store",
    })
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && Array.isArray(data.reviews)) {
          setRoomReviews(data.reviews);
        }
      })
      .catch(() => {
        if (!cancelled) setRoomReviews([]);
      });

    return () => {
      cancelled = true;
    };
  }, [room?._id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!room?._id) return;
    setReviewStatus({ type: "", message: "" });

    if (!reviewForm.name.trim() || reviewForm.name.trim().length < 2) {
      setReviewStatus({
        type: "error",
        message: "Please enter your name (at least 2 characters).",
      });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reviewForm.email.trim())) {
      setReviewStatus({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }
    if (!reviewForm.comment.trim() || reviewForm.comment.trim().length < 5) {
      setReviewStatus({
        type: "error",
        message: "Please write a review comment (at least 5 characters).",
      });
      return;
    }

    setReviewSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/api/room-reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: room._id,
          name: reviewForm.name.trim(),
          email: reviewForm.email.trim(),
          rating: reviewForm.rating,
          comment: reviewForm.comment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to submit review.");
      }

      setReviewStatus({
        type: "success",
        message: data.message || "Thank you for your review!",
      });
      setReviewForm({ name: "", email: "", rating: 5, comment: "" });
    } catch (err) {
      setReviewStatus({
        type: "error",
        message: err.message || "Could not submit review.",
      });
    } finally {
      setReviewSubmitting(false);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setActiveImageIdx(0);
    setOpenFaqIdx(0);

    let cancelled = false;
    const loadRoom = async () => {
      try {
        if (!initialRoom) setLoading(true);
        setNotFound(false);
        const res = await fetch(
          `${API_BASE}/api/rooms/${encodeURIComponent(slug)}`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (!cancelled && res.ok && data.room) {
          setRoom(data.room);
        } else if (!cancelled && !initialRoom) {
          setNotFound(true);
        }
      } catch {
        if (!cancelled && !initialRoom) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadRoom();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const gallery = useMemo(() => {
    if (!room) return [];
    const paths = Array.from(
      new Set(
        [
          ...(Array.isArray(room.images) ? room.images : []),
          ...(room.image ? [room.image] : []),
        ].filter(Boolean)
      )
    );
    return paths.map((p) => resolveMediaUrl(p));
  }, [room]);

  const finalPrice = useMemo(() => {
    if (!room) return 0;
    return Number(
      room.finalPrice ??
        Math.max(0, Number(room.price || 0) - Number(room.discountPrice || 0))
    );
  }, [room]);

  const nightsCount = useMemo(() => {
    const start = new Date(bookingForm.checkIn);
    const end = new Date(bookingForm.checkOut);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
    const diff = Math.round((end - start) / 86400000);
    return Math.max(1, diff);
  }, [bookingForm.checkIn, bookingForm.checkOut]);

  const maxGuests = Math.max(1, Number(room?.maxPersons) || 2);

  useEffect(() => {
    setBookingForm((prev) => ({
      ...prev,
      guests: Math.min(Math.max(1, Number(prev.guests) || 1), maxGuests),
    }));
  }, [maxGuests]);

  const handleGuestStep = (delta) => {
    setBookingForm((prev) => {
      const current = Number(prev.guests) || 1;
      const next = Math.min(maxGuests, Math.max(1, current + delta));
      return { ...prev, guests: next };
    });
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!room) return;
    setBookingStatus({ type: "", message: "" });

    if (!bookingForm.name.trim() || !bookingForm.phone.trim()) {
      setBookingStatus({
        type: "error",
        message: "Please enter your name and phone number.",
      });
      return;
    }

    const guestCount = Number(bookingForm.guests) || 1;
    if (guestCount < 1 || guestCount > maxGuests) {
      setBookingStatus({
        type: "error",
        message: `Guests must be between 1 and ${maxGuests}.`,
      });
      return;
    }

    const pendingPayload = {
      room,
      name: bookingForm.name.trim(),
      phone: bookingForm.phone.trim(),
      email: bookingForm.email.trim(),
      checkIn: bookingForm.checkIn,
      checkOut: bookingForm.checkOut,
      guests: guestCount,
    };

    sessionStorage.setItem("pendingBooking", JSON.stringify(pendingPayload));
    navigate("/booking-review", { state: pendingPayload });
  };

  if (loading) {
    return (
      <>
        <Breadcrumb title="Room Details" subtitle="Loading room details..." />
        <div className="RoomDetails-state">Loading room details...</div>
      </>
    );
  }

  if (notFound || !room) {
    return (
      <>
        <Breadcrumb title="Room Not Found" subtitle="The requested room could not be found." />
        <div className="RoomDetails-state">
          <p>We couldn't find the room you're looking for.</p>
          <Link to="/rooms" className="RoomDetails-backBtn">
            <ArrowLeft size={16} /> Back to Rooms &amp; Suites
          </Link>
        </div>
      </>
    );
  }

  const originalPrice = Number(room.price || 0);
  const discount = Number(room.discountPrice || 0);
  const amenities = Array.isArray(room.amenities) ? room.amenities : [];
  const faqs = Array.isArray(room.faqs) ? room.faqs : [];

  return (
    <>
      <Breadcrumb
        title={room.title}
        subtitle={room.location || "SriKshetra Residency, Puri"}
      />

      <section className="RoomDetails-page">
        <div className="RoomDetails-container">
          {/* Breadcrumb Bar */}
          <nav className="RoomDetails-crumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <Link to="/rooms">Rooms &amp; Suites</Link>
            <span>/</span>
            <strong>{room.title}</strong>
          </nav>

          <div className="RoomDetails-layout">
            {/* LEFT CONTENT */}
            <div className="RoomDetails-main">
              {/* GALLERY */}
              <div className="RoomDetails-galleryCard">
                <div className="RoomDetails-heroMedia">
                  {gallery[activeImageIdx] ? (
                    <img
                      src={gallery[activeImageIdx]}
                      alt={`${room.title} view ${activeImageIdx + 1}`}
                    />
                  ) : (
                    <div className="RoomDetails-noImg">No Image Available</div>
                  )}

                  <div className="RoomDetails-heroBadges">
                    {room.featured && (
                      <span className="RoomDetails-badge is-featured">
                        <Sparkles size={13} /> Featured Room
                      </span>
                    )}
                    {room.isOffer && (
                      <span className="RoomDetails-badge is-offer">
                        <Tag size={13} /> Special Offer
                      </span>
                    )}
                  </div>

                  {gallery.length > 1 && (
                    <>
                      <button
                        type="button"
                        className="RoomDetails-navBtn prev"
                        onClick={() =>
                          setActiveImageIdx(
                            (prev) => (prev - 1 + gallery.length) % gallery.length
                          )
                        }
                        aria-label="Previous photo"
                      >
                        <ChevronLeft size={20} />
                      </button>
                      <button
                        type="button"
                        className="RoomDetails-navBtn next"
                        onClick={() =>
                          setActiveImageIdx((prev) => (prev + 1) % gallery.length)
                        }
                        aria-label="Next photo"
                      >
                        <ChevronRight size={20} />
                      </button>
                    </>
                  )}
                </div>

                {gallery.length > 1 && (
                  <div className="RoomDetails-thumbs">
                    {gallery.map((src, idx) => (
                      <button
                        type="button"
                        key={src}
                        className={`RoomDetails-thumb ${
                          idx === activeImageIdx ? "is-active" : ""
                        }`}
                        onClick={() => setActiveImageIdx(idx)}
                      >
                        <img src={src} alt={`Thumbnail ${idx + 1}`} />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* HEADER INFO */}
              <div className="RoomDetails-card RoomDetails-headerCard">
                <div className="RoomDetails-oneLineHeader">
                  <div className="RoomDetails-titleBlock">
                    <h1>{room.title}</h1>
                    <p className="RoomDetails-location">
                      <MapPin size={15} />
                      <span>{room.location || "SriKshetra Residency, Puri, Odisha"}</span>
                    </p>
                  </div>

                  <div className="RoomDetails-inlineHighlights">
                    <span className="RoomDetails-inlineChip">
                      <BedDouble size={14} />
                      <strong>{room.totalRooms || 1}</strong>{" "}
                      {(room.totalRooms || 1) === 1 ? "Room" : "Rooms"} Available
                    </span>
                    <span className="RoomDetails-inlineChip">
                      <Users size={14} />
                      Max <strong>{room.maxPersons || 2}</strong> Guests
                    </span>
                  </div>
                </div>
              </div>

              {/* POLICIES & RULES */}
              <div className="RoomDetails-card RoomDetails-policiesCard">
                <div className="RoomDetails-policiesTopHead">
                  <h2>Policies &amp; Rules</h2>
                  <span className="RoomDetails-cancelAvailBadge">
                    <CheckCircle2 size={14} /> Cancellation Available
                  </span>
                </div>

                <div className="RoomDetails-policySummaryGrid">
                  <div className="RoomDetails-policyTile">
                    <span className="RoomDetails-policyTileIcon">
                      <LogIn size={17} />
                    </span>
                    <div>
                      <small>Check-In</small>
                      <strong>{formatTime12h(room.checkIn)}</strong>
                    </div>
                  </div>

                  <div className="RoomDetails-policyTile">
                    <span className="RoomDetails-policyTileIcon">
                      <LogOut size={17} />
                    </span>
                    <div>
                      <small>Check-Out</small>
                      <strong>{formatTime12h(room.checkOut)}</strong>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="RoomDetails-policyTile is-clickable"
                    onClick={() => setPolicyModal("cancel")}
                  >
                    <span className="RoomDetails-policyTileIcon is-green">
                      <ShieldCheck size={17} />
                    </span>
                    <div>
                      <small>Cancellation</small>
                      <strong className="RoomDetails-linkText">
                        View Policy <ChevronRight size={14} />
                      </strong>
                    </div>
                  </button>
                </div>

                <div className="RoomDetails-policyActionCards">
                  <button
                    type="button"
                    className="RoomDetails-policyActionCard"
                    onClick={() => {
                      setActivePolicyTab("extraBed");
                      setPolicyModal("rules");
                    }}
                  >
                    <span className="RoomDetails-policyActionIcon is-gold">
                      <BedDouble size={18} />
                    </span>
                    <div className="RoomDetails-policyActionText">
                      <strong>Extra Bed Policy</strong>
                      <span>₹560 per extra person (above 5 yrs)</span>
                    </div>
                    <ChevronRight size={17} className="RoomDetails-policyChevron" />
                  </button>

                  <button
                    type="button"
                    className="RoomDetails-policyActionCard is-featuredRule"
                    onClick={() => {
                      setActivePolicyTab("all");
                      setPolicyModal("rules");
                    }}
                  >
                    <span className="RoomDetails-policyActionIcon is-teal">
                      <ScrollText size={18} />
                    </span>
                    <div className="RoomDetails-policyActionText">
                      <strong>Read All House Rules</strong>
                      <span>Family stay, ID proof, food &amp; pet policy</span>
                    </div>
                    <ChevronRight size={17} className="RoomDetails-policyChevron" />
                  </button>
                </div>
              </div>

              {/* AMENITIES */}
              {amenities.length > 0 && (
                <div className="RoomDetails-card">
                  <h2>Room &amp; Hotel Amenities</h2>
                  <div className="RoomDetails-amenitiesGrid">
                    {amenities.map((item) => {
                      const IconComp = AMENITY_ICON_MAP[item] || CheckCircle2;
                      return (
                        <div className="RoomDetails-amenityPill" key={item}>
                          <span className="RoomDetails-amenityIcon">
                            <IconComp size={16} />
                          </span>
                          <span>{item}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* DESCRIPTION */}
              <div className="RoomDetails-card">
                <h2>About This Room</h2>
                <div
                  className="RoomDetails-richContent"
                  dangerouslySetInnerHTML={{
                    __html: room.description || "<p>Comfortable room stay.</p>",
                  }}
                />
              </div>

              {/* SPECIFICATION */}
              <div className="RoomDetails-card">
                <h2>Room Specifications</h2>
                {room.specification &&
                room.specification.replace(/<[^>]*>/g, "").trim() ? (
                  <div
                    className="RoomDetails-richContent"
                    dangerouslySetInnerHTML={{ __html: room.specification }}
                  />
                ) : (
                  <p className="RoomDetails-emptyText">
                    No specifications added for this room yet.
                  </p>
                )}
              </div>

              {/* FAQS */}
              <div className="RoomDetails-card">
                <h2>Frequently Asked Questions</h2>
                {faqs.length > 0 ? (
                  <div className="RoomDetails-faqList">
                    {faqs.map((faq, idx) => {
                      const isOpen = openFaqIdx === idx;
                      return (
                        <div
                          className={`RoomDetails-faqItem ${isOpen ? "is-open" : ""}`}
                          key={idx}
                        >
                          <button
                            type="button"
                            className="RoomDetails-faqQ"
                            onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                          >
                            <span>{faq.question}</span>
                            <ChevronDown size={18} />
                          </button>
                          {isOpen && (
                            <div className="RoomDetails-faqA">{faq.answer}</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="RoomDetails-emptyText">
                    No FAQs added for this room yet.
                  </p>
                )}
              </div>

              {/* GUEST REVIEWS & WRITE A REVIEW */}
              <div className="RoomDetails-card">
                <div className="RoomDetails-reviewsHead">
                  <h2>Guest Reviews ({roomReviews.length})</h2>
                  {roomReviews.length > 0 && (
                    <span className="RoomDetails-avgBadge">
                      <Star size={14} fill="#e8892b" color="#e8892b" />
                      {(
                        roomReviews.reduce(
                          (acc, r) => acc + (Number(r.rating) || 0),
                          0
                        ) / roomReviews.length
                      ).toFixed(1)}{" "}
                      / 5
                    </span>
                  )}
                </div>

                {roomReviews.length > 0 ? (
                  <div className="RoomDetails-reviewsList">
                    {roomReviews.map((rev) => (
                      <div className="RoomDetails-reviewCard" key={rev._id}>
                        <div className="RoomDetails-reviewTop">
                          <div className="RoomDetails-reviewAuthor">
                            <span className="RoomDetails-reviewAvatar">
                              {(rev.name || "G").trim().charAt(0).toUpperCase()}
                            </span>
                            <div>
                              <strong>{rev.name}</strong>
                              <small>
                                {rev.createdAt
                                  ? new Date(rev.createdAt).toLocaleDateString(
                                      "en-IN",
                                      {
                                        day: "2-digit",
                                        month: "short",
                                        year: "numeric",
                                      }
                                    )
                                  : ""}
                              </small>
                            </div>
                          </div>

                          <div className="RoomDetails-reviewStars">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                size={14}
                                fill={i < rev.rating ? "#e8892b" : "none"}
                                color={i < rev.rating ? "#e8892b" : "#cbd5e1"}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="RoomDetails-reviewText">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="RoomDetails-emptyText">
                    No published reviews for this room yet. Be the first to review!
                  </p>
                )}

                <form
                  className="RoomDetails-reviewForm"
                  onSubmit={handleReviewSubmit}
                >
                  <h3>
                    <MessageSquarePlus size={18} /> Write a Review
                  </h3>

                  <div className="RoomDetails-reviewRatingRow">
                    <span>Your Rating:</span>
                    <div className="RoomDetails-starPicker">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() =>
                            setReviewForm((p) => ({ ...p, rating: star }))
                          }
                          aria-label={`${star} star`}
                        >
                          <Star
                            size={20}
                            fill={star <= reviewForm.rating ? "#e8892b" : "none"}
                            color={star <= reviewForm.rating ? "#e8892b" : "#cbd5e1"}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="RoomDetails-reviewInputs">
                    <input
                      type="text"
                      placeholder="Your Name *"
                      value={reviewForm.name}
                      onChange={(e) =>
                        setReviewForm((p) => ({ ...p, name: e.target.value }))
                      }
                      required
                    />
                    <input
                      type="email"
                      placeholder="Your Email *"
                      value={reviewForm.email}
                      onChange={(e) =>
                        setReviewForm((p) => ({ ...p, email: e.target.value }))
                      }
                      required
                    />
                  </div>

                  <textarea
                    rows={3}
                    placeholder="Share your experience staying in this room..."
                    value={reviewForm.comment}
                    onChange={(e) =>
                      setReviewForm((p) => ({ ...p, comment: e.target.value }))
                    }
                    required
                  />

                  {reviewStatus.message && (
                    <div
                      className={`RoomDetails-alert ${reviewStatus.type}`}
                      role="status"
                    >
                      {reviewStatus.message}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="RoomDetails-reviewSubmitBtn"
                    disabled={reviewSubmitting}
                  >
                    {reviewSubmitting ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              </div>
            </div>

            {/* RIGHT BOOKING SIDEBAR */}
            <aside className="RoomDetails-sidebar">
              <div className="RoomDetails-bookingCard">
                <div className="RoomDetails-priceHeader">
                  <div>
                    <span className="RoomDetails-priceLabel">Starting From</span>
                    <div className="RoomDetails-priceRow">
                      <strong>₹{finalPrice.toLocaleString("en-IN")}</strong>
                      <span>/ night</span>
                    </div>
                  </div>
                  {discount > 0 && originalPrice > finalPrice && (
                    <div className="RoomDetails-saveBox">
                      <del>₹{originalPrice.toLocaleString("en-IN")}</del>
                      <span>Save ₹{discount.toLocaleString("en-IN")}</span>
                    </div>
                  )}
                </div>

                <form className="RoomDetails-form" onSubmit={handleBookingSubmit}>
                  <label>
                    <span>Full Name *</span>
                    <input
                      type="text"
                      placeholder="Enter your name"
                      value={bookingForm.name}
                      onChange={(e) =>
                        setBookingForm((p) => ({ ...p, name: e.target.value }))
                      }
                      required
                    />
                  </label>

                  <label>
                    <span>Phone Number *</span>
                    <input
                      type="tel"
                      placeholder="Enter your phone"
                      value={bookingForm.phone}
                      onChange={(e) =>
                        setBookingForm((p) => ({ ...p, phone: e.target.value }))
                      }
                      required
                    />
                  </label>

                  <label>
                    <span>Email Address</span>
                    <input
                      type="email"
                      placeholder="Enter your email"
                      value={bookingForm.email}
                      onChange={(e) =>
                        setBookingForm((p) => ({ ...p, email: e.target.value }))
                      }
                    />
                  </label>

                  <div className="RoomDetails-dateGrid">
                    <label>
                      <span><Calendar size={13} /> Check-In</span>
                      <input
                        type="date"
                        value={bookingForm.checkIn}
                        onChange={(e) =>
                          setBookingForm((p) => ({ ...p, checkIn: e.target.value }))
                        }
                        required
                      />
                    </label>
                    <label>
                      <span><Calendar size={13} /> Check-Out</span>
                      <input
                        type="date"
                        min={bookingForm.checkIn}
                        value={bookingForm.checkOut}
                        onChange={(e) =>
                          setBookingForm((p) => ({ ...p, checkOut: e.target.value }))
                        }
                        required
                      />
                    </label>
                  </div>

                  <div className="RoomDetails-guestField">
                    <span className="RoomDetails-guestLabel">
                      Guests (Max {maxGuests})
                    </span>
                    <div className="RoomDetails-counter">
                      <button
                        type="button"
                        className="RoomDetails-counterBtn"
                        onClick={() => handleGuestStep(-1)}
                        disabled={Number(bookingForm.guests) <= 1}
                        aria-label="Decrease guests"
                      >
                        −
                      </button>
                      <span className="RoomDetails-counterValue" aria-live="polite">
                        {bookingForm.guests}
                      </span>
                      <button
                        type="button"
                        className="RoomDetails-counterBtn"
                        onClick={() => handleGuestStep(1)}
                        disabled={Number(bookingForm.guests) >= maxGuests}
                        aria-label="Increase guests"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="RoomDetails-totalRow">
                    <span>
                      Estimated ({nightsCount} {nightsCount === 1 ? "night" : "nights"})
                    </span>
                    <strong>
                      ₹{(finalPrice * nightsCount).toLocaleString("en-IN")}
                    </strong>
                  </div>

                  {bookingStatus.message && (
                    <div
                      className={`RoomDetails-alert ${bookingStatus.type}`}
                      role="status"
                    >
                      {bookingStatus.message}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="RoomDetails-submitBtn"
                    disabled={submitting}
                  >
                    {submitting ? "Submitting..." : "Book This Room"}
                  </button>
                </form>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* POLICIES & RULES MODAL */}
      {policyModal === "rules" && (
        <div
          className="RoomDetails-modalOverlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setPolicyModal(null);
          }}
        >
          <div className="RoomDetails-modal" role="dialog" aria-modal="true">
            <div className="RoomDetails-modalHead">
              <h3>About - {room.title}</h3>
              <button
                type="button"
                className="RoomDetails-modalClose"
                onClick={() => setPolicyModal(null)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="RoomDetails-policyTabs">
              <button
                type="button"
                className={`RoomDetails-policyTab ${
                  activePolicyTab === "all" ? "is-active" : ""
                }`}
                onClick={() => setActivePolicyTab("all")}
              >
                <ScrollText size={14} />
                <span>All Rules</span>
              </button>
              {POLICY_SECTIONS.map((sec) => {
                const Icon = sec.icon;
                return (
                  <button
                    type="button"
                    key={sec.key}
                    className={`RoomDetails-policyTab ${
                      activePolicyTab === sec.key ? "is-active" : ""
                    }`}
                    onClick={() => setActivePolicyTab(sec.key)}
                  >
                    <Icon size={14} />
                    <span>{sec.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="RoomDetails-modalBody">
              {(activePolicyTab === "all"
                ? POLICY_SECTIONS
                : POLICY_SECTIONS.filter((sec) => sec.key === activePolicyTab)
              ).map((sec) => {
                const Icon = sec.icon;
                return (
                  <div
                    key={sec.key}
                    className={`RoomDetails-policyBlock ${
                      activePolicyTab === sec.key ? "is-focused" : ""
                    }`}
                  >
                    <h4>
                      <Icon size={16} /> {sec.label}
                    </h4>
                    <ul>
                      {sec.items.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* CANCELLATION POLICY MODAL */}
      {policyModal === "cancel" && (
        <div
          className="RoomDetails-modalOverlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setPolicyModal(null);
          }}
        >
          <div className="RoomDetails-modal" role="dialog" aria-modal="true">
            <div className="RoomDetails-modalHead">
              <h3>Cancellation Policy</h3>
              <button
                type="button"
                className="RoomDetails-modalClose"
                onClick={() => setPolicyModal(null)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="RoomDetails-modalBody">
              <ol className="RoomDetails-cancelRules">
                {CANCELLATION_RULES.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ol>

              <div className="RoomDetails-policyBlock is-focused">
                <h4>Cancellation Terms</h4>
                <ul>
                  {CANCELLATION_TERMS.map((term) => (
                    <li key={term}>{term}</li>
                  ))}
                </ul>
              </div>

              <div className="RoomDetails-policyBlock">
                <h4>How to Cancel</h4>
                <ul>
                  {HOW_TO_CANCEL.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
              </div>

              <p className="RoomDetails-cancelNote">
                <strong>Note:</strong> Cancellation policy may vary during peak
                seasons and special events. Please check your booking confirmation
                for specific terms.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default RoomDetails;
