import crypto from "crypto";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Booking from "../models/Booking.js";
import Room from "../models/Room.js";
import { removeUploadedFile } from "../middleware/upload.js";
import { sendOtpEmail, sendAccountCreatedEmail } from "../utils/mailer.js";
import { generateInvoicePdfBuffer } from "../utils/invoicePdf.js";

const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${derived}`;
};

const verifyPassword = (password, storedHash = "") => {
  const [salt, key] = String(storedHash).split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(String(password), salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
};

const signUserToken = (user) => {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("JWT_SECRET is not configured on the server.");
  }
  return jwt.sign(
    {
      userId: user._id.toString(),
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: "user",
    },
    jwtSecret,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  avatar: user.avatar || "",
  status: user.status,
  loginCount: user.loginCount || 0,
  lastLoginAt: user.lastLoginAt,
  createdAt: user.createdAt,
});

export const registerUser = async (req, res) => {
  try {
    const { name = "", email = "", phone = "", password = "" } = req.body || {};

    if (!name.trim() || !email.trim() || !phone.trim() || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, phone, and password are required." });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    const cleanDigits = phone.replace(/\D/g, "");
    if (cleanDigits.length < 10) {
      return res.status(400).json({ message: "Please enter a valid 10-digit phone number." });
    }

    if (String(password).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail }).select("_id").lean();
    if (existing) {
      return res.status(409).json({ message: "An account with this email already exists. Please login." });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      passwordHash: hashPassword(password),
      lastLoginAt: new Date(),
      loginCount: 1,
      status: "Active",
    });

    const token = signUserToken(user);

    sendAccountCreatedEmail({
      to: user.email,
      name: user.name,
      phone: user.phone,
    }).catch((err) => console.error("Account welcome email failed:", err.message));

    res.status(201).json({
      message: "Account created and logged in successfully.",
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Registration failed." });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email = "", password = "" } = req.body || {};
    const normalizedEmail = String(email).trim().toLowerCase();

    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    if (user.status === "Blocked") {
      return res.status(403).json({ message: "Your account has been blocked. Contact support." });
    }

    user.lastLoginAt = new Date();
    user.loginCount = (Number(user.loginCount) || 0) + 1;
    await user.save();

    const token = signUserToken(user);
    res.json({
      message: "Login successful.",
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Login failed." });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    res.json({ user: sanitizeUser(req.user) });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch user profile." });
  }
};

export const updateCurrentUser = async (req, res) => {
  try {
    const { name, phone } = req.body || {};
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (name !== undefined) {
      if (!String(name).trim()) {
        return res.status(400).json({ message: "Full name cannot be empty." });
      }
      user.name = String(name).trim();
    }

    if (phone !== undefined) {
      const digits = String(phone).replace(/\D/g, "");
      if (digits.length < 10) {
        if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
        return res.status(400).json({ message: "Enter a valid 10-digit phone number." });
      }
      user.phone = String(phone).trim();
    }

    if (req.uploadedImagePath) {
      if (user.avatar) removeUploadedFile(user.avatar);
      user.avatar = req.uploadedImagePath;
    }

    await user.save();
    res.json({ message: "Profile updated successfully.", user: sanitizeUser(user) });
  } catch (err) {
    if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
    res.status(500).json({ message: err.message || "Failed to update profile." });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const email = String(req.user.email || "").trim().toLowerCase();
    const phoneDigits = String(req.user.phone || "").replace(/\D/g, "").slice(-10);

    const orFilters = [];
    if (email) {
      orFilters.push({ email: new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") });
    }
    if (phoneDigits) {
      orFilters.push({ phone: new RegExp(`${phoneDigits}$`) });
    }

    const bookings = orFilters.length
      ? await Booking.find({ $or: orFilters }).sort({ createdAt: -1 }).lean()
      : [];

    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch your bookings." });
  }
};

export const getBookingInvoicePdf = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).lean();
    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    const userEmail = String(req.user.email || "").trim().toLowerCase();
    const userDigits = String(req.user.phone || "").replace(/\D/g, "").slice(-10);
    const bookingEmail = String(booking.email || "").trim().toLowerCase();
    const bookingDigits = String(booking.phone || "").replace(/\D/g, "").slice(-10);

    const isOwner =
      (userEmail && bookingEmail && userEmail === bookingEmail) ||
      (userDigits && bookingDigits && userDigits === bookingDigits);

    if (!isOwner) {
      return res.status(403).json({ message: "You are not authorized to access this invoice." });
    }

    if (booking.paymentStatus !== "paid") {
      return res.status(400).json({ message: "Invoice is only available for paid bookings." });
    }

    const roomDoc = booking.room
      ? await Room.findOne({ title: booking.room }).lean()
      : null;

    const pdfBuffer = await generateInvoicePdfBuffer({
      ...booking,
      email: booking.email || req.user.email || "",
      roomDetails: roomDoc,
    });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="Invoice-${booking.code || booking._id}.pdf"`
    );
    res.send(pdfBuffer);
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to generate invoice PDF." });
  }
};

export const resetUserPassword = async (req, res) => {
  try {
    const { currentPassword = "", newPassword = "" } = req.body || {};
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current and new password are required." });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters." });
    }

    const user = await User.findById(req.user._id).select("+passwordHash");
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (!verifyPassword(currentPassword, user.passwordHash)) {
      return res.status(401).json({ message: "Current password is incorrect." });
    }

    user.passwordHash = hashPassword(newPassword);
    await user.save();

    res.json({ message: "Password updated successfully." });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to reset password." });
  }
};

const hashOtp = (otp) =>
  crypto.createHash("sha256").update(String(otp).trim()).digest("hex");

export const sendResetOtp = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ message: "Please enter your email address." });
    }

    const user = await User.findOne({ email }).select(
      "+resetOtpHash +resetOtpExpiresAt +resetOtpVerified"
    );
    if (!user) {
      return res.status(404).json({ message: "No account found with this email address." });
    }
    if (user.status === "Blocked") {
      return res.status(403).json({ message: "Your account has been blocked." });
    }

    const otp = String(crypto.randomInt(100000, 999999));
    user.resetOtpHash = hashOtp(otp);
    user.resetOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    user.resetOtpVerified = false;
    await user.save();

    await sendOtpEmail({ to: user.email, name: user.name, otp });

    res.json({
      message: `OTP sent to ${user.email}. Please check your inbox.`,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to send OTP email." });
  }
};

export const verifyResetOtp = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const otp = String(req.body?.otp || "").trim();

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and 6-digit OTP are required." });
    }

    const user = await User.findOne({ email }).select(
      "+resetOtpHash +resetOtpExpiresAt +resetOtpVerified"
    );
    if (!user || !user.resetOtpHash || !user.resetOtpExpiresAt) {
      return res.status(400).json({ message: "No active OTP request found. Please request a new OTP." });
    }

    if (user.resetOtpExpiresAt.getTime() < Date.now()) {
      return res.status(400).json({ message: "OTP has expired. Please request a new one." });
    }

    if (hashOtp(otp) !== user.resetOtpHash) {
      return res.status(400).json({ message: "Invalid OTP. Please check and try again." });
    }

    user.resetOtpVerified = true;
    await user.save();

    res.json({
      valid: true,
      message: "OTP verified successfully! Enter your new password.",
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to verify OTP." });
  }
};

export const resetPasswordWithOtp = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const otp = String(req.body?.otp || "").trim();
    const newPassword = String(req.body?.newPassword || "");

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ message: "Email, OTP, and new password are required." });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters." });
    }

    const user = await User.findOne({ email }).select(
      "+passwordHash +resetOtpHash +resetOtpExpiresAt +resetOtpVerified"
    );
    if (!user || !user.resetOtpHash || !user.resetOtpExpiresAt) {
      return res.status(400).json({ message: "OTP session expired. Please request a new OTP." });
    }

    if (user.resetOtpExpiresAt.getTime() < Date.now()) {
      return res.status(400).json({ message: "OTP has expired. Please request a new one." });
    }

    if (!user.resetOtpVerified || hashOtp(otp) !== user.resetOtpHash) {
      return res.status(400).json({ message: "Please verify a valid OTP before resetting password." });
    }

    user.passwordHash = hashPassword(newPassword);
    user.resetOtpHash = "";
    user.resetOtpExpiresAt = null;
    user.resetOtpVerified = false;
    await user.save();

    res.json({ message: "Password reset successfully!" });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to reset password." });
  }
};

export const getAllUsers = async (_req, res) => {
  try {
    const users = await User.find()
      .sort({ lastLoginAt: -1, createdAt: -1 })
      .lean();
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch users." });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body || {};
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    user.status = status === "Blocked" ? "Blocked" : "Active";
    await user.save();
    res.json({ message: `User marked as ${user.status}.`, user: sanitizeUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update user status." });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    res.json({ message: "User deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete user." });
  }
};
