import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  User,
  CalendarCheck,
  KeyRound,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  BedDouble,
  Users,
  Calendar,
  Eye,
  EyeOff,
  Camera,
  ArrowLeft,
  ChevronRight,
  CreditCard,
  Clock,
  FileDown,
} from "lucide-react";
import { API_BASE, resolveMediaUrl } from "../../config/api";
import "./AccountPage.css";

const VALID_TABS = ["profile", "bookings", "password"];

const fmtDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const nightsBetween = (a, b) => {
  if (!a || !b) return 1;
  const diff = Math.round(
    (new Date(`${String(b).slice(0, 10)}T00:00:00`) -
      new Date(`${String(a).slice(0, 10)}T00:00:00`)) /
      86400000
  );
  return Math.max(1, Number.isFinite(diff) ? diff : 1);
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

const AccountPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const requestedTab = location.state?.tab;
  const [activeTab, setActiveTab] = useState(() =>
    VALID_TABS.includes(requestedTab) ? requestedTab : "profile"
  );

  useEffect(() => {
    if (VALID_TABS.includes(location.state?.tab)) {
      setActiveTab(location.state.tab);
      setSelectedBooking(null);
    }
  }, [location.state?.tab]);

  const [user, setUser] = useState(() => {
    try {
      const token = localStorage.getItem("userToken");
      const raw = localStorage.getItem("userProfile");
      return token && raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [payingId, setPayingId] = useState("");
  const [downloadingId, setDownloadingId] = useState("");
  const [bookingMsg, setBookingMsg] = useState(null);
  const handledFailedIdRef = React.useRef("");

  useEffect(() => {
    if (VALID_TABS.includes(location.state?.tab)) {
      setActiveTab(location.state.tab);
      setSelectedBooking(null);
      if (location.state.tab === "bookings" && location.state?.failedBookingId) {
        handledFailedIdRef.current = location.state.failedBookingId;
        if (location.state?.message) {
          setBookingMsg({ type: "error", text: location.state.message });
        }
        navigate("/myprofile", { replace: true, state: { tab: "bookings" } });
      } else if (location.state.tab === "bookings" && location.state?.successMessage) {
        setBookingMsg({ type: "success", text: location.state.successMessage });
        navigate("/myprofile", { replace: true, state: { tab: "bookings" } });
      } else if (!location.state?.preserveMsg) {
        setBookingMsg(null);
      }
    }
  }, [location.state, navigate]);

  const [pwForm, setPwForm] = useState({
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [otpStep, setOtpStep] = useState("send"); // "send" | "verify" | "reset"
  const [showPw, setShowPw] = useState({ next: false, conf: false });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("userToken");
    if (!token) {
      navigate("/login", {
        replace: true,
        state: {
          from: "/myprofile",
          message: "Please login to access your profile.",
        },
      });
      return;
    }

    const loadUser = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("userToken");
          localStorage.removeItem("userProfile");
          window.dispatchEvent(new Event("userAuthChanged"));
          navigate("/login", { replace: true, state: { from: "/myprofile" } });
          return;
        }
        const data = await res.json();
        if (res.ok && data.user) {
          setUser(data.user);
          setProfileForm({
            name: data.user.name || "",
            phone: data.user.phone || "",
          });
          localStorage.setItem("userProfile", JSON.stringify(data.user));
        }
      } catch {
        // keep cached user if offline
      }
    };
    loadUser();
  }, [navigate]);

  const fetchMyBookings = useCallback(async () => {
    const token = localStorage.getItem("userToken");
    if (!token) return;
    setBookingsLoading(true);
    setBookingsError("");
    try {
      const res = await fetch(`${API_BASE}/api/users/my-bookings`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not load bookings.");
      const list = Array.isArray(data.bookings) ? data.bookings : [];
      setBookings(list);
      const pendingFailedId = handledFailedIdRef.current;
      if (pendingFailedId) {
        handledFailedIdRef.current = "";
        const failedOrder = list.find((b) => b._id === pendingFailedId);
        if (failedOrder && failedOrder.paymentStatus !== "paid") {
          setSelectedBooking(failedOrder);
        } else {
          setBookingMsg(null);
        }
      }
    } catch (err) {
      setBookingsError(err.message || "Failed to load bookings.");
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "bookings") {
      fetchMyBookings();
    }
  }, [activeTab, fetchMyBookings]);

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userProfile");
    sessionStorage.removeItem("pendingBookingTraveller");
    window.dispatchEvent(new Event("userAuthChanged"));
    navigate("/login", { replace: true });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") && !/\.(jpe?g|png|webp|gif|bmp|svg|avif|heic|heif)$/i.test(file.name)) {
      setProfileMsg({ type: "error", text: "Please select a valid image file." });
      return;
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setProfileMsg(null);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    if (!profileForm.name.trim()) {
      setProfileMsg({ type: "error", text: "Full name is required." });
      return;
    }
    if (profileForm.phone.replace(/\D/g, "").length < 10) {
      setProfileMsg({ type: "error", text: "Enter a valid 10-digit phone number." });
      return;
    }

    const token = localStorage.getItem("userToken");
    setProfileSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", profileForm.name.trim());
      fd.append("phone", profileForm.phone.trim());
      if (avatarFile) {
        fd.append("image", avatarFile);
      }

      const res = await fetch(`${API_BASE}/api/users/me`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update profile.");

      setUser(data.user);
      setAvatarFile(null);
      setAvatarPreview("");
      localStorage.setItem("userProfile", JSON.stringify(data.user));
      window.dispatchEvent(new Event("userAuthChanged"));
      setProfileMsg({ type: "success", text: "Profile updated successfully." });
    } catch (err) {
      setProfileMsg({ type: "error", text: err.message || "Update failed." });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleCompletePayment = async (booking, e) => {
    if (e) e.stopPropagation();
    setBookingMsg(null);

    const token = localStorage.getItem("userToken");
    if (!token) {
      navigate("/login", { state: { from: "/myprofile" } });
      return;
    }

    const dueAmount = Math.max(
      1,
      Number(booking.amount || 0) - Number(booking.paid || 0)
    );

    setPayingId(booking._id);
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        throw new Error("Unable to load Razorpay payment gateway.");
      }

      const orderRes = await fetch(`${API_BASE}/api/payments/create-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: dueAmount,
          name: booking.name || user.name,
          phone: booking.phone || user.phone,
          checkIn: booking.checkIn,
          checkOut: booking.checkOut,
          room: booking.room,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.orderId) {
        throw new Error(orderData.message || "Failed to initiate payment.");
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "SriKhetra Residency",
        description: `Complete payment for ${booking.code} (${booking.room})`,
        order_id: orderData.orderId,
        prefill: {
          name: booking.name || user.name,
          email: booking.email || user.email,
          contact: String(booking.phone || user.phone || "").replace(/\D/g, "").slice(-10),
        },
        theme: { color: "#14839f" },
        modal: {
          ondismiss: () => {
            setPayingId("");
            setBookingMsg({ type: "error", text: "Payment was cancelled." });
          },
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch(`${API_BASE}/api/payments/verify-and-book`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                bookingData: { existingBookingId: booking._id },
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(verifyData.message || "Payment verification failed.");
            }

            const updated = verifyData.booking;
            setBookings((prev) =>
              prev.map((item) => (item._id === updated._id ? updated : item))
            );
            if (selectedBooking?._id === updated._id) {
              setSelectedBooking(updated);
            }
            setBookingMsg({
              type: "success",
              text: `Payment completed for ${updated.code}!`,
            });
          } catch (err) {
            setBookingMsg({
              type: "error",
              text: err.message || "Payment verification failed.",
            });
          } finally {
            setPayingId("");
          }
        },
      });

      rzp.on("payment.failed", (resp) => {
        setPayingId("");
        setBookingMsg({
          type: "error",
          text: resp?.error?.description || "Payment failed. Please try again.",
        });
      });

      rzp.open();
    } catch (err) {
      setBookingMsg({ type: "error", text: err.message || "Could not start payment." });
      setPayingId("");
    }
  };

  const handleDownloadInvoice = async (booking, e) => {
    if (e) e.stopPropagation();
    const token = localStorage.getItem("userToken");
    if (!token) {
      navigate("/login", { state: { from: "/myprofile" } });
      return;
    }

    setDownloadingId(booking._id);
    try {
      const res = await fetch(
        `${API_BASE}/api/users/my-bookings/${booking._id}/invoice`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Could not download invoice.");
      }

      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `Invoice-${booking.code || booking._id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      setBookingMsg({
        type: "error",
        text: err.message || "Failed to download invoice PDF.",
      });
    } finally {
      setDownloadingId("");
    }
  };

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setPwMsg(null);
    if (!user?.email) {
      setPwMsg({ type: "error", text: "No email found for your account." });
      return;
    }

    setPwSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/users/send-reset-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: user.email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to send OTP.");

      setOtpStep("verify");
      setPwMsg({ type: "success", text: data.message || `OTP sent to ${user.email}.` });
    } catch (err) {
      setPwMsg({ type: "error", text: err.message || "Could not send OTP." });
    } finally {
      setPwSaving(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setPwMsg(null);
    if (!pwForm.otp.trim()) {
      setPwMsg({ type: "error", text: "Please enter the 6-digit OTP." });
      return;
    }

    setPwSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/users/verify-reset-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          otp: pwForm.otp.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        throw new Error(data.message || "Invalid OTP.");
      }

      setOtpStep("reset");
      setPwMsg({ type: "success", text: data.message || "OTP verified! Set your new password." });
    } catch (err) {
      setPwMsg({ type: "error", text: err.message || "OTP verification failed." });
    } finally {
      setPwSaving(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setPwMsg(null);
    if (!pwForm.newPassword || !pwForm.confirmPassword) {
      setPwMsg({ type: "error", text: "Please enter and confirm your new password." });
      return;
    }
    if (pwForm.newPassword.length < 6) {
      setPwMsg({ type: "error", text: "New password must be at least 6 characters." });
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwMsg({ type: "error", text: "New passwords do not match." });
      return;
    }

    setPwSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/users/reset-password-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          otp: pwForm.otp.trim(),
          newPassword: pwForm.newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to reset password.");

      setPwForm({ otp: "", newPassword: "", confirmPassword: "" });
      setOtpStep("send");
      setPwMsg({ type: "success", text: data.message || "Password reset successfully!" });
    } catch (err) {
      setPwMsg({ type: "error", text: err.message || "Could not update password." });
    } finally {
      setPwSaving(false);
    }
  };

  if (!user) return null;

  const initial = (user.name || "G").trim().charAt(0).toUpperCase();
  const displayAvatar = avatarPreview || (user.avatar ? resolveMediaUrl(user.avatar) : "");
  const isBookingUnpaid = (b) =>
    b.paymentStatus !== "paid" && Number(b.amount || 0) > Number(b.paid || 0);

  return (
    <section className="AccountPage">
      <div className="AccountPage-container">
        {/* LEFT SIDEBAR */}
        <aside className="AccountPage-sidebar">
          <div className="AccountPage-profileHead">
            <span className="AccountPage-avatar">
              {displayAvatar ? (
                <img src={displayAvatar} alt={user.name} />
              ) : (
                initial
              )}
            </span>
            <div className="AccountPage-profileMeta">
              <h3>{user.name}</h3>
              <p>{user.email}</p>
              <span className="AccountPage-badge">
                <ShieldCheck size={12} /> Verified Guest
              </span>
            </div>
          </div>

          <nav className="AccountPage-nav" aria-label="Account navigation">
            <button
              type="button"
              className={activeTab === "profile" ? "is-active" : ""}
              onClick={() => {
                setProfileMsg(null);
                setSelectedBooking(null);
                setActiveTab("profile");
              }}
            >
              <User size={17} />
              <span>My Profile</span>
            </button>

            <button
              type="button"
              className={activeTab === "bookings" ? "is-active" : ""}
              onClick={() => {
                setBookingMsg(null);
                setSelectedBooking(null);
                setActiveTab("bookings");
              }}
            >
              <CalendarCheck size={17} />
              <span>My Booking</span>
            </button>

            <button
              type="button"
              className={activeTab === "password" ? "is-active" : ""}
              onClick={() => {
                setPwMsg(null);
                setSelectedBooking(null);
                setActiveTab("password");
              }}
            >
              <KeyRound size={17} />
              <span>Reset Password</span>
            </button>
          </nav>

          <div className="AccountPage-sidebarFoot">
            <button
              type="button"
              className="AccountPage-logoutBtn"
              onClick={handleLogout}
            >
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* RIGHT CONTENT */}
        <main className="AccountPage-main">
          {activeTab === "profile" && (
            <div className="AccountPage-card">
              <div className="AccountPage-photoBanner">
                <div className="AccountPage-photoCircle">
                  {displayAvatar ? (
                    <img src={displayAvatar} alt={user.name} />
                  ) : (
                    <span>{initial}</span>
                  )}
                </div>
                <div className="AccountPage-photoText">
                  <h4>{user.name}</h4>
                  <p>Upload a profile photo to personalize your guest account</p>
                  <label className="AccountPage-uploadBtn">
                    <Camera size={15} />
                    <span>{displayAvatar ? "Change Profile Picture" : "Upload Profile Picture"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      hidden
                    />
                  </label>
                </div>
              </div>

              <div className="AccountPage-infoGrid">
                <div className="AccountPage-infoTile">
                  <small>Member Since</small>
                  <strong>{fmtDate(user.createdAt)}</strong>
                </div>
                <div className="AccountPage-infoTile">
                  <small>Total Logins</small>
                  <strong>{user.loginCount || 1}</strong>
                </div>
              </div>

              <form className="AccountPage-form" onSubmit={handleProfileSave}>
                <div className="AccountPage-twoCol">
                  <label className="AccountPage-field">
                    <span>Full Name</span>
                    <div className="AccountPage-inputWrap">
                      <User size={16} />
                      <input
                        type="text"
                        value={profileForm.name}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, name: e.target.value }))
                        }
                        required
                      />
                    </div>
                  </label>

                  <label className="AccountPage-field">
                    <span>Phone Number</span>
                    <div className="AccountPage-inputWrap">
                      <Phone size={16} />
                      <input
                        type="tel"
                        value={profileForm.phone}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, phone: e.target.value }))
                        }
                        required
                      />
                    </div>
                  </label>
                </div>

                <label className="AccountPage-field">
                  <span>Email Address</span>
                  <div className="AccountPage-inputWrap is-readonly">
                    <Mail size={16} />
                    <input type="email" value={user.email || ""} readOnly />
                  </div>
                </label>

                {profileMsg && (
                  <div className={`AccountPage-msg is-${profileMsg.type}`}>
                    {profileMsg.type === "success" ? (
                      <CheckCircle2 size={16} />
                    ) : (
                      <AlertCircle size={16} />
                    )}
                    <span>{profileMsg.text}</span>
                  </div>
                )}

                <div className="AccountPage-actions">
                  <button
                    type="submit"
                    className="AccountPage-primaryBtn"
                    disabled={profileSaving}
                  >
                    {profileSaving ? "Saving..." : "Save Profile Changes"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === "bookings" && !selectedBooking && (
            <div className="AccountPage-card">
              <div className="AccountPage-cardHead">
                <h2>My Booking</h2>
                <p>Click any booking row to view complete order details</p>
              </div>

              {bookingMsg && (
                <div className={`AccountPage-msg is-${bookingMsg.type}`} style={{ marginBottom: 14 }}>
                  {bookingMsg.type === "success" ? (
                    <CheckCircle2 size={16} />
                  ) : (
                    <AlertCircle size={16} />
                  )}
                  <span>{bookingMsg.text}</span>
                </div>
              )}

              {bookingsLoading ? (
                <div className="AccountPage-empty">
                  <CalendarCheck size={34} />
                  <p>Loading your bookings...</p>
                </div>
              ) : bookingsError ? (
                <div className="AccountPage-msg is-error">
                  <AlertCircle size={16} />
                  <span>{bookingsError}</span>
                </div>
              ) : bookings.length === 0 ? (
                <div className="AccountPage-empty">
                  <BedDouble size={36} />
                  <h4>No bookings found yet</h4>
                  <p>Your room reservations will appear here.</p>
                  <Link to="/rooms" className="AccountPage-primaryBtn">
                    Browse Rooms &amp; Suites
                  </Link>
                </div>
              ) : (
                <div className="AccountPage-orderList">
                  {bookings.map((b) => {
                    const unpaid = isBookingUnpaid(b);
                    return (
                      <div
                        key={b._id}
                        className="AccountPage-orderRow"
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          setBookingMsg(null);
                          setSelectedBooking(b);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            setBookingMsg(null);
                            setSelectedBooking(b);
                          }
                        }}
                      >
                        <div className="AccountPage-orderCol is-code">
                          <span className="AccountPage-bookingCode">{b.code}</span>
                          <small>{fmtDate(b.createdAt)}</small>
                        </div>

                        <div className="AccountPage-orderCol is-room">
                          <strong>{b.room}</strong>
                          <small>
                            {fmtDate(b.checkIn)} → {fmtDate(b.checkOut)} · {b.guests} Guests
                          </small>
                        </div>

                        <div className="AccountPage-orderCol is-amount">
                          <strong>₹{Number(b.amount || 0).toLocaleString("en-IN")}</strong>
                          <span className={`AccountPage-payPill is-${b.paymentStatus || "unpaid"}`}>
                            {b.paymentStatus === "paid"
                              ? "Paid"
                              : b.paymentStatus === "failed"
                              ? "Failed"
                              : b.paymentStatus === "partial"
                              ? "Partial"
                              : "Unpaid"}
                          </span>
                        </div>

                        <div className="AccountPage-orderCol is-status">
                          <span className={`AccountPage-status is-${b.status}`}>
                            {b.status}
                          </span>
                        </div>

                        <div className="AccountPage-orderCol is-cta">
                          {b.paymentStatus === "paid" && (
                            <button
                              type="button"
                              className="AccountPage-invoiceBtn"
                              disabled={downloadingId === b._id}
                              onClick={(e) => handleDownloadInvoice(b, e)}
                              title="Download Invoice PDF"
                            >
                              <FileDown size={14} />
                              <span>{downloadingId === b._id ? "..." : "Invoice"}</span>
                            </button>
                          )}
                          {unpaid && (
                            <button
                              type="button"
                              className="AccountPage-payBtn"
                              disabled={payingId === b._id}
                              onClick={(e) => handleCompletePayment(b, e)}
                            >
                              <CreditCard size={14} />
                              <span>{payingId === b._id ? "Paying..." : "Pay Now"}</span>
                            </button>
                          )}
                          <span className="AccountPage-viewArrow" aria-label="View order details">
                            <ChevronRight size={18} />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === "bookings" && selectedBooking && (
            <div className="AccountPage-card">
              <div className="AccountPage-detailTopBar">
                <button
                  type="button"
                  className="AccountPage-backBtn"
                  onClick={() => setSelectedBooking(null)}
                >
                  <ArrowLeft size={16} /> Back to My Bookings
                </button>

                <div className="AccountPage-detailBadges">
                  <span className="AccountPage-bookingCode">{selectedBooking.code}</span>
                  <span className={`AccountPage-status is-${selectedBooking.status}`}>
                    {selectedBooking.status}
                  </span>
                </div>
              </div>

              {bookingMsg && (
                <div className={`AccountPage-msg is-${bookingMsg.type}`} style={{ marginBottom: 16 }}>
                  {bookingMsg.type === "success" ? (
                    <CheckCircle2 size={16} />
                  ) : (
                    <AlertCircle size={16} />
                  )}
                  <span>{bookingMsg.text}</span>
                </div>
              )}

              <div className="AccountPage-detailHeader">
                <div>
                  <h2>{selectedBooking.room}</h2>
                  <p>
                    Booked on {fmtDate(selectedBooking.createdAt)} ·{" "}
                    {nightsBetween(selectedBooking.checkIn, selectedBooking.checkOut)}{" "}
                    {nightsBetween(selectedBooking.checkIn, selectedBooking.checkOut) === 1
                      ? "Night"
                      : "Nights"}
                  </p>
                </div>
                <div className="AccountPage-detailActions">
                  {selectedBooking.paymentStatus === "paid" && (
                    <button
                      type="button"
                      className="AccountPage-invoiceBtn is-lg"
                      disabled={downloadingId === selectedBooking._id}
                      onClick={() => handleDownloadInvoice(selectedBooking)}
                    >
                      <FileDown size={16} />
                      <span>
                        {downloadingId === selectedBooking._id
                          ? "Preparing PDF..."
                          : "Download Invoice PDF"}
                      </span>
                    </button>
                  )}
                  {isBookingUnpaid(selectedBooking) && (
                    <button
                      type="button"
                      className="AccountPage-payBtn is-lg"
                      disabled={payingId === selectedBooking._id}
                      onClick={() => handleCompletePayment(selectedBooking)}
                    >
                      <CreditCard size={16} />
                      <span>
                        {payingId === selectedBooking._id
                          ? "Processing..."
                          : `Pay ₹${Math.max(
                              0,
                              Number(selectedBooking.amount || 0) -
                                Number(selectedBooking.paid || 0)
                            ).toLocaleString("en-IN")} Now`}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              <div className="AccountPage-detailGrid">
                <div className="AccountPage-detailBox">
                  <h4>Stay Details</h4>
                  <div className="AccountPage-detailRows">
                    <div>
                      <span><Calendar size={14} /> Check-In</span>
                      <strong>{fmtDate(selectedBooking.checkIn)}</strong>
                    </div>
                    <div>
                      <span><Calendar size={14} /> Check-Out</span>
                      <strong>{fmtDate(selectedBooking.checkOut)}</strong>
                    </div>
                    <div>
                      <span><BedDouble size={14} /> Rooms</span>
                      <strong>{selectedBooking.roomsCount || 1}</strong>
                    </div>
                    <div>
                      <span><Users size={14} /> Guests</span>
                      <strong>{selectedBooking.guests}</strong>
                    </div>
                    <div>
                      <span><Clock size={14} /> Nights</span>
                      <strong>
                        {nightsBetween(selectedBooking.checkIn, selectedBooking.checkOut)}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="AccountPage-detailBox">
                  <h4>Guest &amp; Payment Details</h4>
                  <div className="AccountPage-detailRows">
                    <div>
                      <span>Guest Name</span>
                      <strong>{selectedBooking.name}</strong>
                    </div>
                    <div>
                      <span>Phone</span>
                      <strong>{selectedBooking.phone}</strong>
                    </div>
                    <div>
                      <span>Total Amount</span>
                      <strong>₹{Number(selectedBooking.amount || 0).toLocaleString("en-IN")}</strong>
                    </div>
                    <div>
                      <span>Paid Amount</span>
                      <strong>₹{Number(selectedBooking.paid || 0).toLocaleString("en-IN")}</strong>
                    </div>
                    <div>
                      <span>Payment Status</span>
                      <strong style={{ textTransform: "capitalize" }}>
                        {selectedBooking.paymentStatus || "unpaid"}
                      </strong>
                    </div>
                    {selectedBooking.razorpayPaymentId && (
                      <div>
                        <span>Payment ID</span>
                        <strong className="AccountPage-mono">
                          {selectedBooking.razorpayPaymentId}
                        </strong>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "password" && (
            <div className="AccountPage-card">
              <div className="AccountPage-cardHead">
                <h2>Reset Password via OTP</h2>
                <p>Verify your email with a 6-digit OTP to set a new password</p>
              </div>

              <div className="AccountPage-otpSteps">
                <span className={otpStep === "send" ? "is-active" : "is-done"}>
                  1. Send OTP
                </span>
                <span
                  className={
                    otpStep === "verify"
                      ? "is-active"
                      : otpStep === "reset"
                      ? "is-done"
                      : ""
                  }
                >
                  2. Verify OTP
                </span>
                <span className={otpStep === "reset" ? "is-active" : ""}>
                  3. New Password
                </span>
              </div>

              {otpStep === "send" && (
                <form className="AccountPage-form" onSubmit={handleSendOtp}>
                  <label className="AccountPage-field">
                    <span>Registered Email Address</span>
                    <div className="AccountPage-inputWrap is-readonly">
                      <Mail size={16} />
                      <input type="email" value={user.email || ""} readOnly />
                    </div>
                  </label>

                  {pwMsg && (
                    <div className={`AccountPage-msg is-${pwMsg.type}`}>
                      {pwMsg.type === "success" ? (
                        <CheckCircle2 size={16} />
                      ) : (
                        <AlertCircle size={16} />
                      )}
                      <span>{pwMsg.text}</span>
                    </div>
                  )}

                  <div className="AccountPage-actions">
                    <button
                      type="submit"
                      className="AccountPage-primaryBtn"
                      disabled={pwSaving}
                    >
                      {pwSaving ? "Sending OTP..." : "Send OTP to Email"}
                    </button>
                  </div>
                </form>
              )}

              {otpStep === "verify" && (
                <form className="AccountPage-form" onSubmit={handleVerifyOtp}>
                  <label className="AccountPage-field">
                    <span>Enter 6-Digit OTP sent to {user.email}</span>
                    <div className="AccountPage-inputWrap">
                      <KeyRound size={16} />
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        placeholder="Enter 6-digit OTP"
                        value={pwForm.otp}
                        onChange={(e) =>
                          setPwForm((p) => ({
                            ...p,
                            otp: e.target.value.replace(/\D/g, ""),
                          }))
                        }
                        required
                      />
                    </div>
                  </label>

                  {pwMsg && (
                    <div className={`AccountPage-msg is-${pwMsg.type}`}>
                      {pwMsg.type === "success" ? (
                        <CheckCircle2 size={16} />
                      ) : (
                        <AlertCircle size={16} />
                      )}
                      <span>{pwMsg.text}</span>
                    </div>
                  )}

                  <div className="AccountPage-actions AccountPage-actions--split">
                    <button
                      type="button"
                      className="AccountPage-backBtn"
                      onClick={() => handleSendOtp()}
                      disabled={pwSaving}
                    >
                      Resend OTP
                    </button>
                    <button
                      type="submit"
                      className="AccountPage-primaryBtn"
                      disabled={pwSaving}
                    >
                      {pwSaving ? "Verifying..." : "Verify OTP"}
                    </button>
                  </div>
                </form>
              )}

              {otpStep === "reset" && (
                <form className="AccountPage-form" onSubmit={handleResetPassword}>
                  <div className="AccountPage-twoCol">
                    <label className="AccountPage-field">
                      <span>New Password</span>
                      <div className="AccountPage-inputWrap">
                        <KeyRound size={16} />
                        <input
                          type={showPw.next ? "text" : "password"}
                          placeholder="Minimum 6 characters"
                          value={pwForm.newPassword}
                          onChange={(e) =>
                            setPwForm((p) => ({ ...p, newPassword: e.target.value }))
                          }
                          required
                        />
                        <button
                          type="button"
                          className="AccountPage-eye"
                          onClick={() => setShowPw((s) => ({ ...s, next: !s.next }))}
                        >
                          {showPw.next ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </label>

                    <label className="AccountPage-field">
                      <span>Confirm New Password</span>
                      <div className="AccountPage-inputWrap">
                        <KeyRound size={16} />
                        <input
                          type={showPw.conf ? "text" : "password"}
                          placeholder="Re-enter new password"
                          value={pwForm.confirmPassword}
                          onChange={(e) =>
                            setPwForm((p) => ({ ...p, confirmPassword: e.target.value }))
                          }
                          required
                        />
                        <button
                          type="button"
                          className="AccountPage-eye"
                          onClick={() => setShowPw((s) => ({ ...s, conf: !s.conf }))}
                        >
                          {showPw.conf ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </label>
                  </div>

                  {pwMsg && (
                    <div className={`AccountPage-msg is-${pwMsg.type}`}>
                      {pwMsg.type === "success" ? (
                        <CheckCircle2 size={16} />
                      ) : (
                        <AlertCircle size={16} />
                      )}
                      <span>{pwMsg.text}</span>
                    </div>
                  )}

                  <div className="AccountPage-actions">
                    <button
                      type="submit"
                      className="AccountPage-primaryBtn"
                      disabled={pwSaving}
                    >
                      {pwSaving ? "Updating..." : "Reset Password"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </main>
      </div>
    </section>
  );
};

export default AccountPage;
