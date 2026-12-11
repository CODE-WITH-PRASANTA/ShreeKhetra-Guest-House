import mongoose from "mongoose";

const teamMemberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      required: true,
    },
    social: {
      facebook: { type: String, default: "", trim: true },
      twitter: { type: String, default: "", trim: true },
      linkedin: { type: String, default: "", trim: true },
      instagram: { type: String, default: "", trim: true },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("TeamMember", teamMemberSchema);
