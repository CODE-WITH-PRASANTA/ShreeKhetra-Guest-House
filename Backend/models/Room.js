import mongoose from "mongoose";

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, trim: true, required: true, maxlength: 300 },
    answer: { type: String, trim: true, required: true, maxlength: 1500 },
  },
  { _id: false }
);

const roomSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Room title is required"],
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      required: [true, "Room description is required"],
      trim: true,
      maxlength: 20000,
    },
    specification: {
      type: String,
      trim: true,
      default: "",
      maxlength: 20000,
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
      maxlength: 200,
    },
    checkIn: {
      type: String,
      default: "12:00",
    },
    checkOut: {
      type: String,
      default: "11:00",
    },
    maxPersons: {
      type: Number,
      default: 2,
      min: 1,
      max: 20,
    },
    totalRooms: {
      type: Number,
      default: 1,
      min: 1,
      max: 500,
    },
    price: {
      type: Number,
      required: [true, "Room price is required"],
      min: 0,
    },
    discountPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    finalPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    amenities: {
      type: [String],
      default: [],
    },
    faqs: {
      type: [faqSchema],
      default: [],
    },
    image: {
      type: String,
      default: "",
    },
    images: {
      type: [String],
      default: [],
    },
    featured: {
      type: Boolean,
      default: false,
    },
    isOffer: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  { timestamps: true }
);

const Room = mongoose.model("Room", roomSchema);

export default Room;
