import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  X,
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
} from "lucide-react";
import { API_BASE } from "../../config/api";
import "./AccountDrawer.css";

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

const AccountDrawer = ({
  open,
  initialTab = "profile",
  user,
  onClose,
  onUserUpdated,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState(initialTab);

  // Profile form state
  const [profileForm, setProfileForm] = useState({ name: "", phone: "" });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState(null);

  // Bookings state
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState("");

  // Reset password state
  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPw, setShowPw] = useState({ cur: false, next: false, conf: false });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState(null);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab || "profile");
      setProfileMsg(null);
      setPwMsg(null);
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || "",
        phone: user.phone || "",
      });
    }
  }, [user]);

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
      setBookings(Array.isArray(data.bookings) ? data.bookings : []);
    } catch (err) {
      setBookingsError(err.message || "Failed to load bookings.");
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open && activeTab === "bookings") {
      fetchMyBookings();
    }
  }, [open, activeTab, fetchMyBookings]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !user) return null;

  const initial = (user.name || "G").trim().charAt(0).toUpperCase();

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
      const res = await fetch(`${API_BASE}/api/users/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: profileForm.name.trim(),
          phone: profileForm.phone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update profile.");

      localStorage.setItem("userProfile", JSON.stringify(data.user));
      onUserUpdated?.(data.user);
      window.dispatchEvent(new Event("userAuthChanged"));
      setProfileMsg({ type: "success", text: "Profile updated successfully." });
    } catch (err) {
      setProfileMsg({ type: "error", text: err.message || "Update failed." });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setPwMsg(null);

    if (!pwForm.currentPassword || !pwForm.newPassword || !pwForm.confirmPassword) {
      setPwMsg({ type: "error", text: "Please fill in all password fields." });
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

    const token = localStorage.getItem("userToken");
    setPwSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/users/reset-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to reset password.");

      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPwMsg({ type: "success", text: data.message || "Password updated successfully." });
    } catch (err) {
      setPwMsg({ type: "error", text: err.message || "Could not update password." });
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="AccountDrawer-overlay" onClick={onClose}>
      <aside
        className="AccountDrawer-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label="Guest account panel"
      >
        {/* Header */}
        <div className="AccountDrawer-head">
          <div className="AccountDrawer-headUser">
            <span className="AccountDrawer-avatar">{initial}</span>
            <div className="AccountDrawer-headMeta">
              <h3>{user.name}</h3>
              <p>{user.email}</p>
              <span className="AccountDrawer-badge">
                <ShieldCheck size={12} /> Verified Guest
              </span>
            </div>
          </div>

          <button
            type="button"
            className="AccountDrawer-close"
            onClick={onClose}
            aria-label="Close account panel"
          >
            <X size={18} />
          </button>
        </div>

        {/* 3 Sidebar Navigation Tabs */}
        <div className="AccountDrawer-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "profile"}
            className={activeTab === "profile" ? "is-active" : ""}
            onClick={() => setActiveTab("profile")}
          >
            <User size={15} />
            <span>My Profile</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "bookings"}
            className={activeTab === "bookings" ? "is-active" : ""}
            onClick={() => setActiveTab("bookings")}
          >
            <CalendarCheck size={15} />
            <span>My Booking</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "password"}
            className={activeTab === "password" ? "is-active" : ""}
            onClick={() => setActiveTab("password")}
          >
            <KeyRound size={15} />
            <span>Reset Password</span>
          </button>
        </div>

        {/* Body */}
        <div className="AccountDrawer-body">
          {activeTab === "profile" && (
            <form className="AccountDrawer-form" onSubmit={handleProfileSave}>
              <div className="AccountDrawer-infoGrid">
                <div className="AccountDrawer-infoTile">
                  <small>Member Since</small>
                  <strong>{fmtDate(user.createdAt)}</strong>
                </div>
                <div className="AccountDrawer-infoTile">
                  <small>Total Logins</small>
                  <strong>{user.loginCount || 1}</strong>
                </div>
              </div>

              <label className="AccountDrawer-field">
                <span>Full Name</span>
                <div className="AccountDrawer-inputWrap">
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

              <label className="AccountDrawer-field">
                <span>Email Address</span>
                <div className="AccountDrawer-inputWrap is-readonly">
                  <Mail size={16} />
                  <input type="email" value={user.email || ""} readOnly />
                </div>
              </label>

              <label className="AccountDrawer-field">
                <span>Phone Number</span>
                <div className="AccountDrawer-inputWrap">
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

              {profileMsg && (
                <div className={`AccountDrawer-msg is-${profileMsg.type}`}>
                  {profileMsg.type === "success" ? (
                    <CheckCircle2 size={15} />
                  ) : (
                    <AlertCircle size={15} />
                  )}
                  <span>{profileMsg.text}</span>
                </div>
              )}

              <button
                type="submit"
                className="AccountDrawer-primaryBtn"
                disabled={profileSaving}
              >
                {profileSaving ? "Saving..." : "Save Profile Changes"}
              </button>
            </form>
          )}

          {activeTab === "bookings" && (
            <div className="AccountDrawer-bookings">
              {bookingsLoading ? (
                <div className="AccountDrawer-empty">
                  <CalendarCheck size={30} />
                  <p>Loading your bookings...</p>
                </div>
              ) : bookingsError ? (
                <div className="AccountDrawer-msg is-error">
                  <AlertCircle size={15} />
                  <span>{bookingsError}</span>
                </div>
              ) : bookings.length === 0 ? (
                <div className="AccountDrawer-empty">
                  <BedDouble size={32} />
                  <h4>No bookings found yet</h4>
                  <p>Your confirmed room reservations will appear here.</p>
                  <Link
                    to="/rooms"
                    className="AccountDrawer-primaryBtn"
                    onClick={onClose}
                  >
                    Browse Rooms &amp; Suites
                  </Link>
                </div>
              ) : (
                bookings.map((b) => (
                  <div className="AccountDrawer-bookingCard" key={b._id}>
                    <div className="AccountDrawer-bookingTop">
                      <span className="AccountDrawer-bookingCode">{b.code}</span>
                      <span className={`AccountDrawer-status is-${b.status}`}>
                        {b.status}
                      </span>
                    </div>

                    <h4>{b.room}</h4>

                    <div className="AccountDrawer-bookingMeta">
                      <span>
                        <Calendar size={13} /> {fmtDate(b.checkIn)} → {fmtDate(b.checkOut)}
                      </span>
                      <span>
                        <Users size={13} /> {b.guests} Guests · {b.roomsCount || 1}{" "}
                        {(b.roomsCount || 1) === 1 ? "Room" : "Rooms"}
                      </span>
                    </div>

                    <div className="AccountDrawer-bookingFoot">
                      <div>
                        <small>Amount Paid</small>
                        <strong>₹{Number(b.paid || b.amount || 0).toLocaleString("en-IN")}</strong>
                      </div>
                      {b.razorpayPaymentId && (
                        <small className="AccountDrawer-payId" title={b.razorpayPaymentId}>
                          {b.razorpayPaymentId}
                        </small>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "password" && (
            <form className="AccountDrawer-form" onSubmit={handleResetPassword}>
              <label className="AccountDrawer-field">
                <span>Current Password</span>
                <div className="AccountDrawer-inputWrap">
                  <KeyRound size={16} />
                  <input
                    type={showPw.cur ? "text" : "password"}
                    placeholder="Enter current password"
                    value={pwForm.currentPassword}
                    onChange={(e) =>
                      setPwForm((p) => ({ ...p, currentPassword: e.target.value }))
                    }
                    required
                  />
                  <button
                    type="button"
                    className="AccountDrawer-eye"
                    onClick={() => setShowPw((s) => ({ ...s, cur: !s.cur }))}
                  >
                    {showPw.cur ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </label>

              <label className="AccountDrawer-field">
                <span>New Password</span>
                <div className="AccountDrawer-inputWrap">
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
                    className="AccountDrawer-eye"
                    onClick={() => setShowPw((s) => ({ ...s, next: !s.next }))}
                  >
                    {showPw.next ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </label>

              <label className="AccountDrawer-field">
                <span>Confirm New Password</span>
                <div className="AccountDrawer-inputWrap">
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
                    className="AccountDrawer-eye"
                    onClick={() => setShowPw((s) => ({ ...s, conf: !s.conf }))}
                  >
                    {showPw.conf ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </label>

              {pwMsg && (
                <div className={`AccountDrawer-msg is-${pwMsg.type}`}>
                  {pwMsg.type === "success" ? (
                    <CheckCircle2 size={15} />
                  ) : (
                    <AlertCircle size={15} />
                  )}
                  <span>{pwMsg.text}</span>
                </div>
              )}

              <button
                type="submit"
                className="AccountDrawer-primaryBtn"
                disabled={pwSaving}
              >
                {pwSaving ? "Updating..." : "Update Password"}
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="AccountDrawer-foot">
          <button
            type="button"
            className="AccountDrawer-logoutBtn"
            onClick={onLogout}
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </div>
  );
};

export default AccountDrawer;
