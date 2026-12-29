import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  User,
  Phone,
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Sparkles,
  KeyRound,
  CheckCircle2,
} from "lucide-react";
import { API_BASE } from "../../config/api";
import "./UserLogin.css";

const LOGO_IMG =
  "https://pub-12eec17d75bd419bb184af852fe16042.r2.dev/assets/SriKshetra%20Residency%2003.webp";

const UserLogin = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/rooms";
  const noticeMsg = location.state?.message || "";

  const [mode, setMode] = useState("login"); // "login" | "register" | "forgot"
  const [forgotStep, setForgotStep] = useState("send"); // "send" | "verify" | "reset"
  const [forgotOtp, setForgotOtp] = useState("");
  const [forgotNewPw, setForgotNewPw] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const handleChange = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email.trim() || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    if (mode === "register") {
      if (!form.name.trim() || !form.phone.trim()) {
        setError("Please enter your full name and phone number.");
        return;
      }
      if (form.phone.replace(/\D/g, "").length < 10) {
        setError("Please enter a valid 10-digit phone number.");
        return;
      }
      if (form.password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint =
        mode === "register" ? "/api/users/register" : "/api/users/login";
      const payload =
        mode === "register"
          ? {
              name: form.name.trim(),
              email: form.email.trim(),
              phone: form.phone.trim(),
              password: form.password,
            }
          : {
              email: form.email.trim(),
              password: form.password,
            };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        throw new Error(data.message || "Authentication failed.");
      }

      localStorage.setItem("userToken", data.token);
      localStorage.setItem("userProfile", JSON.stringify(data.user || {}));
      window.dispatchEvent(new Event("userAuthChanged"));
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || "Could not complete request.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotAction = async (e) => {
    e.preventDefault();
    setError("");
    setForgotSuccess("");
    setLoading(true);
    try {
      if (forgotStep === "send") {
        const res = await fetch(`${API_BASE}/api/users/send-reset-otp`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: form.email.trim() }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to send OTP.");
        setForgotStep("verify");
        setForgotSuccess(data.message || "OTP sent to your email.");
      } else if (forgotStep === "verify") {
        const res = await fetch(`${API_BASE}/api/users/verify-reset-otp`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: form.email.trim(), otp: forgotOtp.trim() }),
        });
        const data = await res.json();
        if (!res.ok || !data.valid) throw new Error(data.message || "Invalid OTP.");
        setForgotStep("reset");
        setForgotSuccess(data.message || "OTP verified! Set your new password.");
      } else {
        if (forgotNewPw.length < 6) {
          throw new Error("Password must be at least 6 characters.");
        }
        const res = await fetch(`${API_BASE}/api/users/reset-password-otp`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: form.email.trim(),
            otp: forgotOtp.trim(),
            newPassword: forgotNewPw,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to reset password.");
        setMode("login");
        setForgotStep("send");
        setForgotOtp("");
        setForgotNewPw("");
        setForgotSuccess(data.message || "Password reset! Please sign in.");
      }
    } catch (err) {
      setError(err.message || "Request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="UserLogin-viewport">
      <div className="UserLogin-splitCard">
        {/* LEFT BRAND PANEL */}
        <div className="UserLogin-brandPanel">
          <span className="UserLogin-ring UserLogin-ring--one" aria-hidden="true" />
          <span className="UserLogin-ring UserLogin-ring--two" aria-hidden="true" />

          <div className="UserLogin-brandTop">
            <div className="UserLogin-logoWrap">
              <img src={LOGO_IMG} alt="SriKhetra Residency" />
            </div>
            <div>
              <h1>SRIKSHETRA RESIDENCY</h1>
              <span>GUEST HOUSE · PURI</span>
            </div>
          </div>

          <div className="UserLogin-brandBody">
            <span className="UserLogin-pill">
              <Sparkles size={13} /> SERENE. COMFORT. HOSPITALITY.
            </span>

            <h2>
              Your Peaceful Stay,
              <br />
              Effortlessly Booked.
            </h2>

            <p>
              Sign in or create your guest account to confirm room reservations,
              apply exclusive promo offers, and enjoy warm hospitality near
              Jagannath Puri.
            </p>

            <div className="UserLogin-statRow">
              <div className="UserLogin-statBox">
                <strong>24/7</strong>
                <span>Guest Support</span>
              </div>
              <div className="UserLogin-statBox">
                <strong>100%</strong>
                <span>Verified Stays</span>
              </div>
              <div className="UserLogin-statBox">
                <strong>1</strong>
                <span>Seamless Booking</span>
              </div>
            </div>
          </div>

          <div className="UserLogin-brandFoot">
            <span className="UserLogin-securePill">
              <ShieldCheck size={14} /> Secure guest booking portal
            </span>
          </div>
        </div>

        {/* RIGHT FORM PANEL */}
        <div className="UserLogin-formPanel">
          <div className="UserLogin-avatarBadge">
            <User size={24} />
          </div>

          <div className="UserLogin-formHead">
            <h2>
              {mode === "login"
                ? "Welcome back"
                : mode === "register"
                ? "Create account"
                : "Reset password"}
            </h2>
            <p>
              {noticeMsg ||
                (mode === "login"
                  ? "Sign in to confirm your stay and manage your reservation"
                  : mode === "register"
                  ? "Register in seconds to complete your room booking"
                  : "Verify your email with a 6-digit OTP to set a new password")}
            </p>
          </div>

          <div className="UserLogin-tabs">
            <button
              type="button"
              className={mode === "login" ? "is-active" : ""}
              onClick={() => {
                setMode("login");
                setError("");
                setForgotSuccess("");
              }}
            >
              <LogIn size={15} /> Sign In
            </button>
            <button
              type="button"
              className={mode === "register" ? "is-active" : ""}
              onClick={() => {
                setMode("register");
                setError("");
                setForgotSuccess("");
              }}
            >
              <UserPlus size={15} /> Create Account
            </button>
          </div>

          {mode === "forgot" ? (
            <form className="UserLogin-form" onSubmit={handleForgotAction}>
              <div className="UserLogin-inputWrap">
                <Mail size={17} />
                <input
                  type="email"
                  placeholder="Registered Email Address"
                  value={form.email}
                  onChange={handleChange("email")}
                  readOnly={forgotStep !== "send"}
                  required
                />
              </div>

              {forgotStep === "verify" && (
                <div className="UserLogin-inputWrap">
                  <KeyRound size={17} />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Enter 6-digit OTP"
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, ""))}
                    required
                  />
                </div>
              )}

              {forgotStep === "reset" && (
                <div className="UserLogin-inputWrap">
                  <Lock size={17} />
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="New Password (min 6 characters)"
                    value={forgotNewPw}
                    onChange={(e) => setForgotNewPw(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="UserLogin-eye"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label="Toggle password visibility"
                  >
                    {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              )}

              {forgotSuccess && (
                <div className="UserLogin-success">
                  <CheckCircle2 size={16} />
                  <span>{forgotSuccess}</span>
                </div>
              )}

              {error && (
                <div className="UserLogin-error" role="alert">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <button type="submit" className="UserLogin-submit" disabled={loading}>
                <span>
                  {loading
                    ? "Please wait..."
                    : forgotStep === "send"
                    ? "Send OTP"
                    : forgotStep === "verify"
                    ? "Verify OTP"
                    : "Update Password"}
                </span>
                {!loading && <ArrowRight size={17} />}
              </button>
            </form>
          ) : (
            <form className="UserLogin-form" onSubmit={handleSubmit}>
            {mode === "register" && (
              <>
                <div className="UserLogin-inputWrap">
                  <User size={17} />
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={form.name}
                    onChange={handleChange("name")}
                    required
                  />
                </div>

                <div className="UserLogin-inputWrap">
                  <Phone size={17} />
                  <input
                    type="tel"
                    placeholder="Mobile Number (10 digits)"
                    value={form.phone}
                    onChange={handleChange("phone")}
                    required
                  />
                </div>
              </>
            )}

            <div className="UserLogin-inputWrap">
              <Mail size={17} />
              <input
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={handleChange("email")}
                required
              />
            </div>

            <div className="UserLogin-inputWrap">
              <Lock size={17} />
              <input
                type={showPass ? "text" : "password"}
                placeholder={
                  mode === "register"
                    ? "Password (min 6 characters)"
                    : "Password"
                }
                value={form.password}
                onChange={handleChange("password")}
                required
              />
              <button
                type="button"
                className="UserLogin-eye"
                onClick={() => setShowPass((v) => !v)}
                aria-label="Toggle password visibility"
              >
                {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>

            {mode === "login" && (
              <div className="UserLogin-optionsRow">
                <label className="UserLogin-remember">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  className="UserLogin-forgotBtn"
                  onClick={() => {
                    setMode("forgot");
                    setForgotStep("send");
                    setError("");
                    setForgotSuccess("");
                  }}
                >
                  Forgot password?
                </button>
              </div>
            )}

            {forgotSuccess && (
              <div className="UserLogin-success">
                <CheckCircle2 size={16} />
                <span>{forgotSuccess}</span>
              </div>
            )}

            {error && (
              <div className="UserLogin-error" role="alert">
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="UserLogin-submit"
              disabled={loading}
            >
              <span>
                {loading
                  ? "Please wait..."
                  : mode === "login"
                  ? "Sign in to continue"
                  : "Create account & continue"}
              </span>
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>
          )}

          <p className="UserLogin-copyright">
            © {new Date().getFullYear()} SriKhetra Residency. All rights reserved.
          </p>
        </div>
      </div>
    </section>
  );
};

export default UserLogin;
