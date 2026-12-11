import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 120,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      maxlength: 160,
    },
    phone: {
      type: String,
      required: [true, "Phone is required"],
      trim: true,
      maxlength: 40,
    },
    message: {
      type: String,
      trim: true,
      default: "",
      maxlength: 2000,
    },
    package: {
      type: String,
      trim: true,
      default: "Contact Enquiry",
    },
    destination: {
      type: String,
      trim: true,
      default: "ShreeKhetra Guest House",
    },
    travelStart: {
      type: String,
      default: "",
    },
    travelEnd: {
      type: String,
      default: "",
    },
    travelers: {
      type: Number,
      default: 1,
      min: 1,
    },
    status: {
      type: String,
      enum: ["New", "In Progress", "Replied"],
      default: "New",
    },
    date: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    time: {
      type: String,
      default: () =>
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
    },
    source: {
      type: String,
      default: "Contact Page",
    },
  },
  { timestamps: true }
);

const Enquiry = mongoose.model("Enquiry", enquirySchema);

export default Enquiry;
