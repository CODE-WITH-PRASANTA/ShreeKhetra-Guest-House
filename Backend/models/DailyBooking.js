import mongoose from "mongoose";

const dailyBookingSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Guest name is required"],
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      trim: true,
      default: "",
      maxlength: 160,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      maxlength: 40,
    },
    room: {
      type: String,
      required: [true, "Room type is required"],
      trim: true,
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
    message: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },
    source: {
      type: String,
      default: "Website",
    },
  },
  { timestamps: true }
);

const DailyBooking = mongoose.model("DailyBooking", dailyBookingSchema);

export default DailyBooking;
