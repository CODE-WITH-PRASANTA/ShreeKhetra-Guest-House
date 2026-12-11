import mongoose from "mongoose";

const subCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Sub category name is required"],
      trim: true,
      maxlength: [80, "Sub category name cannot exceed 80 characters"],
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Parent category is required"],
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [240, "Description cannot exceed 240 characters"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

subCategorySchema.index({ category: 1, slug: 1 }, { unique: true });

const SubCategory = mongoose.model("SubCategory", subCategorySchema);

export default SubCategory;
