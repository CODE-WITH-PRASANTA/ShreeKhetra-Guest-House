import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Guest name is required"],
      trim: true,
      maxlength: 100,
    },
    room: {
      type: String,
      trim: true,
      default: "Guest Stay",
      maxlength: 120,
    },
    role: {
      type: String,
      trim: true,
      default: "Verified Guest",
      maxlength: 100,
    },
    location: {
      type: String,
      trim: true,
      default: "",
      maxlength: 120,
    },
    date: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: [true, "Review comment is required"],
      trim: true,
      maxlength: 1500,
    },
    photo: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["pending", "approved", "hidden"],
      default: "pending",
    },
    featured: {
      type: Boolean,
      default: false,
    },
    reply: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

const Review = mongoose.model("Review", reviewSchema);

export default Review;
