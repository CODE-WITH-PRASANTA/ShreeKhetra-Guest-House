import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { State, City } from "country-state-city";
import {
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  Calendar,
  Clock,
  Users,
  BedDouble,
  Search,
  ChevronDown,
  TicketPercent,
  Tag,
  X,
} from "lucide-react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import { API_BASE } from "../../config/api";
import { formatTime12h, roomSlug } from "../../utils/roomUtils";
import "./BookingReview.css";

const formatDDMMYYYY = (iso = "") => {
  if (!iso) return "—";
  const parts = String(iso).slice(0, 10).split("-");
  if (parts.length !== 3) return iso;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
};

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const BookingReview = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const stateData = useMemo(() => {
    if (location.state?.room) {
      sessionStorage.setItem("pendingBooking", JSON.stringify(location.state));
      return location.state;
    }
    try {
      const saved = sessionStorage.getItem("pendingBooking");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }, [location.state]);

  const room = stateData?.room || null;

  const indianStates = useMemo(
    () =>
      State.getStatesOfCountry("IN").sort((a, b) =>
        a.name.localeCompare(b.name)
      ),
    []
  );

  const [traveller, setTraveller] = useState(() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem("userProfile") || "null");
      const draft = !location.state?.room
        ? JSON.parse(sessionStorage.getItem("pendingBookingTraveller") || "null")
        : null;
      if (draft) {
        return {
          fullName:
            draft.fullName ||
            [draft.firstName, draft.lastName].filter(Boolean).join(" ") ||
            stateData?.name ||
            savedUser?.name ||
            "",
          email: draft.email || stateData?.email || savedUser?.email || "",
          phone: draft.phone || stateData?.phone || savedUser?.phone || "",
          stateCode: draft.stateCode || "",
          state: draft.state || "",
          city: draft.city || "",
          arrivalDate:
            draft.arrivalDate ||
            stateData?.checkIn ||
            new Date().toISOString().slice(0, 10),
          arrivalTime: draft.arrivalTime || room?.checkIn || "12:00",
          acceptedTerms: Boolean(draft.acceptedTerms),
        };
      }
      return {
        fullName: stateData?.name || savedUser?.name || "",
        email: stateData?.email || savedUser?.email || "",
        phone: stateData?.phone || savedUser?.phone || "",
        stateCode: "",
        state: "",
        city: "",
        arrivalDate: stateData?.checkIn || new Date().toISOString().slice(0, 10),
        arrivalTime: room?.checkIn || "12:00",
        acceptedTerms: false,
      };
    } catch {
      return {
        fullName: stateData?.name || "",
        email: stateData?.email || "",
        phone: stateData?.phone || "",
        stateCode: "",
        state: "",
        city: "",
        arrivalDate: stateData?.checkIn || new Date().toISOString().slice(0, 10),
        arrivalTime: room?.checkIn || "12:00",
        acceptedTerms: false,
      };
    }
  });

  useEffect(() => {
    if (!location.state?.room) return;
    sessionStorage.removeItem("pendingBookingTraveller");
    let savedUser = null;
    try {
      savedUser = JSON.parse(localStorage.getItem("userProfile") || "null");
    } catch {
      savedUser = null;
    }
    setTraveller((prev) => ({
      ...prev,
      fullName: location.state.name || savedUser?.name || prev.fullName,
      email: location.state.email || savedUser?.email || prev.email,
      phone: location.state.phone || savedUser?.phone || prev.phone,
      arrivalDate: location.state.checkIn || prev.arrivalDate,
      arrivalTime: location.state.room?.checkIn || prev.arrivalTime,
    }));
  }, [location.state]);

  const citiesForState = useMemo(() => {
    if (!traveller.stateCode) return [];
    return City.getCitiesOfState("IN", traveller.stateCode).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [traveller.stateCode]);

  const roomsCount = Math.max(1, Number(stateData?.roomsCount) || 1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [cityOpen, setCityOpen] = useState(false);
  const [cityQuery, setCityQuery] = useState("");
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponFeedback, setCouponFeedback] = useState(null);

  useEffect(() => {
    let active = true;
    const loadCoupons = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/coupons?status=Active`);
        const data = await res.json();
        if (active && res.ok && Array.isArray(data.coupons)) {
          const validList = data.coupons.filter((c) => {
            if (Number(c.usage || 0) >= Number(c.limit || 0)) return false;
            if (c.expiry) {
              const exp = new Date(c.expiry);
              if (!Number.isNaN(exp.getTime())) {
                exp.setHours(23, 59, 59, 999);
                if (exp.getTime() < Date.now()) return false;
              }
            }
            return true;
          });
          setAvailableCoupons(validList);
        }
      } catch {
        // ignore if coupons fail to load
      }
    };
    loadCoupons();
    return () => {
      active = false;
    };
  }, []);

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return citiesForState;
    return citiesForState.filter((c) => c.name.toLowerCase().includes(q));
  }, [citiesForState, cityQuery]);

  const checkIn = stateData?.checkIn || new Date().toISOString().slice(0, 10);
  const checkOut =
    stateData?.checkOut ||
    new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const guests = Number(stateData?.guests) || 1;

  const nightsCount = useMemo(() => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
    return Math.max(1, Math.round((end - start) / 86400000));
  }, [checkIn, checkOut]);

  const pricePerNight = Number(
    room?.finalPrice ??
      Math.max(0, Number(room?.price || 0) - Number(room?.discountPrice || 0))
  );
  const subTotal = pricePerNight * nightsCount * roomsCount;
  const discountAmount = appliedCoupon
    ? Math.min(subTotal, Number(appliedCoupon.discountAmount) || 0)
    : 0;
  const grandTotal = Math.max(0, subTotal - discountAmount);

  const applyCouponCode = async (rawCode) => {
    const code = String(rawCode ?? couponInput).trim().toUpperCase();
    if (!code) {
      setCouponFeedback({ type: "error", text: "Please enter a coupon code." });
      return;
    }

    setCouponLoading(true);
    setCouponFeedback(null);
    try {
      const res = await fetch(`${API_BASE}/api/coupons/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, amount: subTotal }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        throw new Error(data.message || "Could not apply coupon.");
      }

      setCouponInput(data.coupon.code);
      setAppliedCoupon({
        ...data.coupon,
        discountAmount: data.discountAmount,
      });
      setCouponFeedback({
        type: "success",
        text: data.message || `Coupon ${data.coupon.code} applied!`,
      });
    } catch (err) {
      setAppliedCoupon(null);
      setCouponFeedback({
        type: "error",
        text: err.message || "Invalid coupon code.",
      });
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponFeedback(null);
  };

  if (!room) {
    return (
      <>
        <Breadcrumb
          title="Booking Review"
          subtitle="Select a room to continue your reservation."
        />
        <div className="BookingReview-empty">
          <p>No room selected for booking review.</p>
          <Link to="/rooms" className="BookingReview-backLink">
            <ArrowLeft size={16} /> Browse Rooms &amp; Suites
          </Link>
        </div>
      </>
    );
  }

  const handleStateChange = (e) => {
    const code = e.target.value;
    const found = indianStates.find((s) => s.isoCode === code);
    setTraveller((prev) => ({
      ...prev,
      stateCode: code,
      state: found ? found.name : "",
      city: "",
    }));
    setCityQuery("");
    setCityOpen(false);
  };

  const handleBookNow = async (e) => {
    e.preventDefault();
    setError("");

    const userToken = localStorage.getItem("userToken");
    if (!userToken) {
      sessionStorage.setItem("pendingBookingTraveller", JSON.stringify(traveller));
      navigate("/login", {
        state: {
          from: "/booking-review",
          message: "Please login or create an account to confirm your booking.",
        },
      });
      return;
    }

    if (
      !traveller.fullName.trim() ||
      !traveller.email.trim() ||
      !traveller.phone.trim() ||
      !traveller.state.trim() ||
      !traveller.city.trim()
    ) {
      setError("Please fill in all required traveller information fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(traveller.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    const cleanDigits = traveller.phone.replace(/\D/g, "");
    if (cleanDigits.length < 10) {
      setError("Please enter a valid 10-digit contact number.");
      return;
    }

    setSubmitting(true);
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error(
          "Unable to load Razorpay payment gateway. Please check your internet connection."
        );
      }

      const fullName = traveller.fullName.trim();
      const bookingPayload = {
        name: fullName,
        phone: traveller.phone.trim(),
        email: traveller.email.trim(),
        room: room.title,
        roomsCount,
        checkIn,
        checkOut,
        guests,
        adults: guests,
        children: 0,
        amount: grandTotal,
        couponCode: appliedCoupon?.code || "",
        source: `Booking Review (${traveller.city.trim()}, ${traveller.state}) · Arrival ${formatTime12h(traveller.arrivalTime)}`,
      };

      const orderRes = await fetch(`${API_BASE}/api/payments/create-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userToken}`,
        },
        body: JSON.stringify({
          amount: grandTotal,
          name: fullName,
          phone: traveller.phone.trim(),
          checkIn,
          checkOut,
          room: room.title,
        }),
      });
      const orderData = await orderRes.json();
      if (orderRes.status === 401 || orderRes.status === 403) {
        localStorage.removeItem("userToken");
        localStorage.removeItem("userProfile");
        sessionStorage.setItem("pendingBookingTraveller", JSON.stringify(traveller));
        navigate("/login", {
          state: {
            from: "/booking-review",
            message: orderData.message || "Please login to continue your booking.",
          },
        });
        return;
      }
      if (!orderRes.ok || !orderData.orderId) {
        throw new Error(orderData.message || "Failed to initialize payment order.");
      }

      let paymentHandled = false;

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "SriKshetra Residency",
        description: `${room.title} (${nightsCount} ${nightsCount === 1 ? "Night" : "Nights"})`,
        order_id: orderData.orderId,
        prefill: {
          name: fullName,
          email: traveller.email.trim(),
          contact: cleanDigits.slice(-10),
        },
        theme: {
          color: "#14839f",
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
          },
        },
        handler: async (response) => {
          paymentHandled = true;
          try {
            const verifyRes = await fetch(
              `${API_BASE}/api/payments/verify-and-book`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${userToken}`,
                },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  bookingData: bookingPayload,
                }),
              }
            );

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(
                verifyData.message || "Payment verification failed."
              );
            }

            sessionStorage.removeItem("pendingBooking");
            sessionStorage.removeItem("pendingBookingTraveller");
            navigate("/myprofile", {
              replace: true,
              state: {
                tab: "bookings",
                successMessage: `Booking ${verifyData.booking?.code || ""} confirmed! Payment successful.`,
              },
            });
          } catch (err) {
            setError(
              err.message || "Payment succeeded but booking verification failed."
            );
          } finally {
            setSubmitting(false);
          }
        },
      });

      rzp.on("payment.failed", async (resp) => {
        if (paymentHandled) return;
        const failureText =
          resp?.error?.description ||
          "Your payment didn't go through as it was declined by the bank. Try another payment method or contact your bank.";
        let failedBookingId = "";
        try {
          const failRes = await fetch(`${API_BASE}/api/payments/record-failed`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${userToken}`,
            },
            body: JSON.stringify({
              razorpay_order_id:
                resp?.error?.metadata?.order_id || orderData.orderId,
              razorpay_payment_id: resp?.error?.metadata?.payment_id || "",
              failureReason: failureText,
              bookingData: bookingPayload,
            }),
          });
          const failData = await failRes.json();
          if (failRes.ok && failData.booking?._id) {
            failedBookingId = failData.booking._id;
          }
        } catch {
          // ignore if recording failed order errors
        } finally {
          setSubmitting(false);
          sessionStorage.removeItem("pendingBooking");
          sessionStorage.removeItem("pendingBookingTraveller");
          navigate("/myprofile", {
            replace: true,
            state: {
              tab: "bookings",
              failedBookingId,
              message: failureText,
            },
          });
        }
      });

      rzp.open();
    } catch (err) {
      setError(err.message || "Unable to initiate payment right now.");
      setSubmitting(false);
    }
  };

  return (
    <>
      <Breadcrumb
        title="Review & Confirm Booking"
        subtitle={`${room.title} · ${room.location || "SriKshetra Residency, Puri"}`}
      />

      <section className="BookingReview-page">
        <div className="BookingReview-container">
          {confirmedBooking ? (
            <div className="BookingReview-successCard">
              <div className="BookingReview-successIcon">
                <CheckCircle2 size={46} />
              </div>
              <h2>Booking Confirmed!</h2>
              <p>
                Thank you, <strong>{confirmedBooking.name}</strong>. Your
                reservation for <strong>{room.title}</strong> has been saved.
              </p>
              <div className="BookingReview-refBox">
                <span>Booking Reference</span>
                <strong>{confirmedBooking.code}</strong>
              </div>
              <div className="BookingReview-successMeta">
                <span>Check-In: {formatDDMMYYYY(checkIn)} ({formatTime12h(room.checkIn)})</span>
                <span>Check-Out: {formatDDMMYYYY(checkOut)} ({formatTime12h(room.checkOut)})</span>
                {confirmedBooking.razorpayPaymentId && (
                  <span>Payment ID: {confirmedBooking.razorpayPaymentId}</span>
                )}
                <span>Total Paid: ₹{grandTotal.toLocaleString("en-IN")}</span>
              </div>
              <div className="BookingReview-successActions">
                <Link
                  to={`/rooms/${roomSlug(room.title)}`}
                  className="BookingReview-btnSecondary"
                >
                  Back to Room
                </Link>
                <Link to="/rooms" className="BookingReview-btnPrimary">
                  Explore More Rooms
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="BookingReview-topBar">
                <div>
                  <h2>Secure Booking only takes 1 minute</h2>
                  <p>Act now, availability may change for your selected dates.</p>
                </div>
                <div className="BookingReview-secureBadge">
                  <ShieldCheck size={22} />
                  <div>
                    <strong>100% SECURED</strong>
                    <small>Verified Guest House Booking</small>
                  </div>
                </div>
              </div>

              <form className="BookingReview-grid" onSubmit={handleBookNow} noValidate>
                {/* LEFT: TRAVELLER INFORMATION */}
                <div className="BookingReview-card">
                  <div className="BookingReview-cardHead">
                    <h3>Traveller Information</h3>
                  </div>

                  <div className="BookingReview-cardBody">
                    <label className="BookingReview-field">
                      <span>
                        Full Name <em>*</em>
                      </span>
                      <input
                        type="text"
                        placeholder="Enter Full Name"
                        value={traveller.fullName}
                        onChange={(e) =>
                          setTraveller((p) => ({
                            ...p,
                            fullName: e.target.value,
                          }))
                        }
                        required
                      />
                    </label>

                    <label className="BookingReview-field">
                      <span>
                        Email <em>*</em>
                      </span>
                      <input
                        type="email"
                        placeholder="Enter Email Address"
                        value={traveller.email}
                        onChange={(e) =>
                          setTraveller((p) => ({ ...p, email: e.target.value }))
                        }
                        required
                      />
                    </label>

                    <label className="BookingReview-field">
                      <span>
                        Contact No. <em>*</em>
                      </span>
                      <input
                        type="tel"
                        placeholder="Enter Contact Number"
                        value={traveller.phone}
                        onChange={(e) =>
                          setTraveller((p) => ({ ...p, phone: e.target.value }))
                        }
                        required
                      />
                    </label>

                    <div className="BookingReview-twoCol">
                      <label className="BookingReview-field">
                        <span>
                          State <em>*</em>
                        </span>
                        <select
                          value={traveller.stateCode}
                          onChange={handleStateChange}
                          required
                        >
                          <option value="">Please select State</option>
                          {indianStates.map((st) => (
                            <option key={st.isoCode} value={st.isoCode}>
                              {st.name}
                            </option>
                          ))}
                        </select>
                      </label>

                      <div className="BookingReview-field">
                        <span>
                          City <em>*</em>
                        </span>
                        {citiesForState.length > 0 ? (
                          <div className="BookingReview-cityCombo">
                            <button
                              type="button"
                              className={`BookingReview-cityTrigger ${
                                !traveller.stateCode ? "is-disabled" : ""
                              }`}
                              onClick={() => {
                                if (!traveller.stateCode) return;
                                setCityOpen((o) => !o);
                              }}
                              disabled={!traveller.stateCode}
                            >
                              <span
                                className={
                                  traveller.city ? "" : "is-placeholder"
                                }
                              >
                                {traveller.city || "Search or select City"}
                              </span>
                              <ChevronDown size={16} />
                            </button>

                            {cityOpen && (
                              <div className="BookingReview-cityDropdown">
                                <div className="BookingReview-citySearch">
                                  <Search size={14} />
                                  <input
                                    type="text"
                                    placeholder="Search city..."
                                    value={cityQuery}
                                    onChange={(e) =>
                                      setCityQuery(e.target.value)
                                    }
                                    autoFocus
                                  />
                                </div>
                                <div className="BookingReview-cityList">
                                  {filteredCities.length > 0 ? (
                                    filteredCities.map((c) => (
                                      <button
                                        type="button"
                                        key={c.name}
                                        className={`BookingReview-cityOption ${
                                          traveller.city === c.name
                                            ? "is-selected"
                                            : ""
                                        }`}
                                        onClick={() => {
                                          setTraveller((p) => ({
                                            ...p,
                                            city: c.name,
                                          }));
                                          setCityOpen(false);
                                          setCityQuery("");
                                        }}
                                      >
                                        {c.name}
                                      </button>
                                    ))
                                  ) : (
                                    <div className="BookingReview-cityEmpty">
                                      No matching city found
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <input
                            type="text"
                            placeholder={
                              traveller.stateCode
                                ? "Enter City"
                                : "Select State first"
                            }
                            value={traveller.city}
                            onChange={(e) =>
                              setTraveller((p) => ({
                                ...p,
                                city: e.target.value,
                              }))
                            }
                            disabled={!traveller.stateCode}
                            required
                          />
                        )}
                      </div>
                    </div>

                    <div className="BookingReview-twoCol">
                      <label className="BookingReview-field">
                        <span>
                          Expt. Arrival Date <em>*</em>
                        </span>
                        <input
                          type="date"
                          value={traveller.arrivalDate}
                          onChange={(e) =>
                            setTraveller((p) => ({
                              ...p,
                              arrivalDate: e.target.value,
                            }))
                          }
                          required
                        />
                      </label>

                      <label className="BookingReview-field">
                        <span>
                          Expt. Arrival Time <em>*</em>
                        </span>
                        <input
                          type="time"
                          value={traveller.arrivalTime}
                          onChange={(e) =>
                            setTraveller((p) => ({
                              ...p,
                              arrivalTime: e.target.value,
                            }))
                          }
                          required
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* RIGHT: BOOKING REVIEW */}
                <div className="BookingReview-rightCol">
                  <div className="BookingReview-card">
                    <div className="BookingReview-cardHead">
                      <h3>Booking Review</h3>
                    </div>

                    <div className="BookingReview-cardBody">
                      <h4 className="BookingReview-hotelTitle">
                        SriKshetra Residency —{" "}
                        {room.location || "Jagannath Puri"}
                      </h4>

                      <div className="BookingReview-summaryTable">
                        <div className="BookingReview-summaryRow is-shaded">
                          <span>
                            <BedDouble size={14} /> Room Type
                          </span>
                          <strong>{room.title}</strong>
                        </div>
                        <div className="BookingReview-summaryRow">
                          <span>
                            <Calendar size={14} /> Check-In
                          </span>
                          <strong>
                            {formatDDMMYYYY(checkIn)} ({formatTime12h(room.checkIn)})
                          </strong>
                        </div>
                        <div className="BookingReview-summaryRow is-shaded">
                          <span>
                            <Calendar size={14} /> Check-Out
                          </span>
                          <strong>
                            {formatDDMMYYYY(checkOut)} ({formatTime12h(room.checkOut)})
                          </strong>
                        </div>
                        <div className="BookingReview-summaryRow">
                          <span>
                            <Clock size={14} /> Nights
                          </span>
                          <strong>{nightsCount}</strong>
                        </div>
                        <div className="BookingReview-summaryRow is-shaded">
                          <span>No of Rooms</span>
                          <strong>{roomsCount}</strong>
                        </div>
                        <div className="BookingReview-summaryRow">
                          <span>
                            <Users size={14} /> Guests Per Room
                          </span>
                          <strong>{guests}</strong>
                        </div>
                        <div className="BookingReview-summaryRow is-shaded">
                          <span>Price / Room</span>
                          <strong>
                            ₹{pricePerNight.toLocaleString("en-IN")}.00
                          </strong>
                        </div>
                      </div>

                      {/* COUPON APPLY SECTION */}
                      <div className="BookingReview-couponBox">
                        <div className="BookingReview-couponHead">
                          <span>
                            <TicketPercent size={16} /> Have a Coupon Code?
                          </span>
                          {appliedCoupon && (
                            <button
                              type="button"
                              className="BookingReview-couponRemove"
                              onClick={removeCoupon}
                            >
                              <X size={13} /> Remove
                            </button>
                          )}
                        </div>

                        <div className="BookingReview-couponInputRow">
                          <input
                            type="text"
                            placeholder="ENTER PROMO CODE"
                            value={couponInput}
                            onChange={(e) => {
                              setCouponInput(e.target.value.toUpperCase());
                              if (couponFeedback?.type === "error") {
                                setCouponFeedback(null);
                              }
                            }}
                            disabled={couponLoading || Boolean(appliedCoupon)}
                          />
                          <button
                            type="button"
                            className="BookingReview-couponApplyBtn"
                            onClick={() => applyCouponCode(couponInput)}
                            disabled={
                              couponLoading ||
                              Boolean(appliedCoupon) ||
                              !couponInput.trim()
                            }
                          >
                            {couponLoading
                              ? "Checking..."
                              : appliedCoupon
                              ? "Applied"
                              : "Apply"}
                          </button>
                        </div>

                        {couponFeedback && (
                          <div
                            className={`BookingReview-couponMsg is-${couponFeedback.type}`}
                          >
                            {couponFeedback.text}
                          </div>
                        )}

                        {!appliedCoupon && availableCoupons.length > 0 && (
                          <div className="BookingReview-couponChipsWrap">
                            <small>Available offers (click to apply):</small>
                            <div className="BookingReview-couponChips">
                              {availableCoupons.slice(0, 4).map((c) => {
                                const badgeText =
                                  c.type === "Percentage"
                                    ? `${String(c.discount).replace(/%/g, "")}% OFF`
                                    : `₹${String(c.discount).replace(/[^0-9.]/g, "")} OFF`;
                                return (
                                  <button
                                    type="button"
                                    key={c._id}
                                    className="BookingReview-couponChip"
                                    onClick={() => applyCouponCode(c.code)}
                                    disabled={couponLoading}
                                    title={c.title}
                                  >
                                    <Tag size={12} />
                                    <strong>{c.code}</strong>
                                    <span>{badgeText}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="BookingReview-totals">
                        {appliedCoupon && (
                          <>
                            <div>
                              <span>Sub-Total</span>
                              <strong>
                                ₹{subTotal.toLocaleString("en-IN")}.00
                              </strong>
                            </div>
                            <div className="is-discount">
                              <span>
                                Coupon Discount ({appliedCoupon.code})
                              </span>
                              <strong>
                                - ₹{discountAmount.toLocaleString("en-IN")}.00
                              </strong>
                            </div>
                          </>
                        )}
                        <div className="is-grand">
                          <span>Total Payable</span>
                          <strong>
                            ₹{grandTotal.toLocaleString("en-IN")}.00
                          </strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  {error && (
                    <div className="BookingReview-error" role="alert">
                      {error}
                    </div>
                  )}

                  <div className="BookingReview-submitWrap">
                    <button
                      type="submit"
                      className="BookingReview-submitBtn"
                      disabled={submitting}
                    >
                      {submitting ? "PROCESSING..." : "BOOK NOW"}
                    </button>
                  </div>
                </div>
              </form>
            </>
          )}
        </div>
      </section>
    </>
  );
};

export default BookingReview;
