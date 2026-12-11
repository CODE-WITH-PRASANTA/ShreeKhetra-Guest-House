import crypto from "crypto";
import Razorpay from "razorpay";
import Booking from "../models/Booking.js";

const getRazorpayClient = () => {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) {
    throw new Error("Razorpay credentials are not configured on the server.");
  }
  return new Razorpay({ key_id, key_secret });
};

const generateCode = () =>
  `BK-${(Date.now().toString(36) + Math.random().toString(36).slice(2, 4))
    .toUpperCase()
    .slice(-7)}`;

export const createRazorpayOrder = async (req, res) => {
  try {
    const { amount, name, phone, checkIn, checkOut, room } = req.body || {};

    if (!name?.trim() || !phone?.trim() || !checkIn || !checkOut) {
      return res.status(400).json({
        message: "Name, contact number, check-in, and check-out are required.",
      });
    }

    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      return res.status(400).json({ message: "Valid booking amount is required." });
    }

    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: Math.round(numericAmount * 100),
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
      notes: {
        room: String(room || "Room").slice(0, 80),
        guest: name.trim().slice(0, 80),
      },
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    res.status(500).json({
      message: err?.error?.description || err.message || "Failed to initiate Razorpay order.",
    });
  }
};

export const verifyRazorpayAndBook = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookingData = {},
    } = req.body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        message: "Missing Razorpay payment verification details.",
      });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return res.status(500).json({
        message: "Razorpay secret is not configured on the server.",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        message: "Payment verification failed. Invalid signature.",
      });
    }

    const existing = await Booking.findOne({ razorpayPaymentId: razorpay_payment_id }).lean();
    if (existing) {
      return res.json({
        message: "Payment already verified.",
        booking: existing,
      });
    }

    const {
      name = "",
      phone = "",
      email = "",
      room = "Deluxe AC Double Room",
      roomsCount = 1,
      checkIn,
      checkOut,
      guests = 1,
      adults = 1,
      children = 0,
      amount = 0,
      source = "Booking Review (Razorpay)",
    } = bookingData;

    if (!name.trim() || !phone.trim() || !checkIn || !checkOut) {
      return res.status(400).json({
        message: "Incomplete booking details after payment.",
      });
    }

    const numericAmount = Math.max(0, Number(amount) || 0);

    const booking = await Booking.create({
      code: generateCode(),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      room: room.trim(),
      roomsCount: Math.max(1, Number(roomsCount) || 1),
      checkIn,
      checkOut,
      guests: Math.max(1, Number(guests) || 1),
      adults: Math.max(1, Number(adults) || 1),
      children: Math.max(0, Number(children) || 0),
      status: "confirmed",
      amount: numericAmount,
      paid: numericAmount,
      paymentStatus: "paid",
      paymentMethod: "razorpay",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      source,
    });

    res.status(201).json({
      message: "Payment verified and booking confirmed!",
      booking,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message || "Failed to verify payment and save booking.",
    });
  }
};
