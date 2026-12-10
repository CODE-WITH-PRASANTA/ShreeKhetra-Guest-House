import mongoose from "mongoose";

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, "Coupon code is required"],
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: 40,
    },
    title: {
      type: String,
      required: [true, "Coupon title is required"],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 300,
    },
    type: {
      type: String,
      enum: ["Percentage", "Flat"],
      default: "Percentage",
    },
    discount: {
      type: String,
      required: [true, "Discount value is required"],
      trim: true,
    },
    minBooking: {
      type: String,
      trim: true,
      default: "₹0",
    },
    usage: {
      type: Number,
      default: 0,
      min: 0,
    },
    limit: {
      type: Number,
      required: [true, "Usage limit is required"],
      min: 1,
    },
    expiry: {
      type: String,
      required: [true, "Expiry date is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["Active", "Expired"],
      default: "Active",
    },
    color: {
      type: String,
      enum: ["purple", "orange", "green", "blue"],
      default: "purple",
    },
  },
  { timestamps: true }
);

const Coupon = mongoose.model("Coupon", couponSchema);

export default Coupon;
