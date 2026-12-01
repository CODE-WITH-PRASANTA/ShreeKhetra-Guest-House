import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Guest name is required"],
      trim: true,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: [true, "Mobile number is required"],
      trim: true,
      maxlength: 40,
    },
    email: {
      type: String,
      trim: true,
      default: "",
      maxlength: 160,
    },
    room: {
      type: String,
      trim: true,
      default: "Deluxe AC Double Room",
    },
    roomsCount: {
      type: Number,
      default: 1,
      min: 1,
    },
    checkIn: {
      type: String,
      required: [true, "Check-in date is required"],
    },
    checkOut: {
      type: String,
      required: [true, "Check-out date is required"],
    },
    guests: {
      type: Number,
      default: 2,
      min: 1,
    },
    adults: {
      type: Number,
      default: 2,
      min: 1,
    },
    children: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "checked-in", "checked-out", "cancelled"],
      default: "pending",
    },
    amount: {
      type: Number,
      default: 0,
      min: 0,
    },
    paid: {
      type: Number,
      default: 0,
      min: 0,
    },
    paymentStatus: {
      type: String,
      enum: ["unpaid", "partial", "paid", "failed"],
      default: "unpaid",
    },
    paymentMethod: {
      type: String,
      trim: true,
      default: "cash",
    },
    razorpayOrderId: {
      type: String,
      trim: true,
      default: "",
    },
    razorpayPaymentId: {
      type: String,
      trim: true,
      default: "",
    },
    razorpaySignature: {
      type: String,
      trim: true,
      default: "",
    },
    source: {
      type: String,
      default: "Check Availability",
    },
  },
  { timestamps: true }
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
