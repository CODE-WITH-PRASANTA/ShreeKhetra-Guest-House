import mongoose from "mongoose";
import SubCategory from "../models/SubCategory.js";
import Category from "../models/Category.js";

const slugify = (text = "") =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-") || `subcategory-${Date.now()}`;

const escapeRegex = (str = "") => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const getSubCategories = async (req, res) => {
  try {
    const filter = {};
    if (req.query.active === "true") filter.isActive = true;
    if (req.query.category && mongoose.Types.ObjectId.isValid(req.query.category)) {
      filter.category = req.query.category;
    }

    const subCategories = await SubCategory.find(filter)
      .populate("category", "name slug isActive")
      .sort({ name: 1 })
      .lean();

    res.json({ subCategories });
  } catch (err) {
    res
      .status(500)
      .json({ message: err.message || "Failed to fetch sub categories." });
  }
};

export const createSubCategory = async (req, res) => {
  try {
    const { name, category, description = "", isActive = true } = req.body || {};

    if (!category || !mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json({ message: "Valid parent category is required." });
    }

    const parentCategory = await Category.findById(category).lean();
    if (!parentCategory) {
      return res.status(404).json({ message: "Selected parent category does not exist." });
    }

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Sub category name is required." });
    }

    const trimmedName = name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 80) {
      return res
        .status(400)
        .json({ message: "Sub category name must be between 2 and 80 characters." });
    }

    const trimmedDesc = description.toString().trim();
    if (trimmedDesc.length > 240) {
      return res
        .status(400)
        .json({ message: "Description cannot exceed 240 characters." });
    }

    const slug = slugify(trimmedName);

    const existing = await SubCategory.findOne({
      category: parentCategory._id,
      $or: [
        { slug },
        { name: { $regex: new RegExp(`^${escapeRegex(trimmedName)}$`, "i") } },
      ],
    });

    if (existing) {
      return res.status(409).json({
        message: `Sub category "${trimmedName}" already exists under "${parentCategory.name}".`,
      });
    }

    const created = await SubCategory.create({
      name: trimmedName,
      slug,
      category: parentCategory._id,
      description: trimmedDesc,
      isActive: Boolean(isActive),
    });

    const subCategory = await SubCategory.findById(created._id)
      .populate("category", "name slug isActive")
      .lean();

    res.status(201).json({
      message: "Sub category created successfully.",
      subCategory,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: err.message || "Failed to create sub category." });
  }
};

export const updateSubCategory = async (req, res) => {
  try {
    const { name, category, description, isActive } = req.body || {};
    const subCategory = await SubCategory.findById(req.params.id);

    if (!subCategory) {
      return res.status(404).json({ message: "Sub category not found." });
    }

    let targetCategoryId = subCategory.category;
    let targetCategoryName = "";

    if (category !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json({ message: "Valid parent category is required." });
      }
      const parentCategory = await Category.findById(category).lean();
      if (!parentCategory) {
        return res.status(404).json({ message: "Selected parent category does not exist." });
      }
      targetCategoryId = parentCategory._id;
      targetCategoryName = parentCategory.name;
    } else {
      const parentCategory = await Category.findById(subCategory.category).lean();
      targetCategoryName = parentCategory?.name || "selected category";
    }

    const nextName = name !== undefined ? name.trim() : subCategory.name;
    if (!nextName || nextName.length < 2 || nextName.length > 80) {
      return res
        .status(400)
        .json({ message: "Sub category name must be between 2 and 80 characters." });
    }

    const nextSlug = slugify(nextName);
    const duplicate = await SubCategory.findOne({
      _id: { $ne: subCategory._id },
      category: targetCategoryId,
      $or: [
        { slug: nextSlug },
        { name: { $regex: new RegExp(`^${escapeRegex(nextName)}$`, "i") } },
      ],
    });

    if (duplicate) {
      return res.status(409).json({
        message: `Another sub category named "${nextName}" already exists under "${targetCategoryName}".`,
      });
    }

    subCategory.category = targetCategoryId;
    subCategory.name = nextName;
    subCategory.slug = nextSlug;

    if (description !== undefined) {
      const trimmedDesc = description.toString().trim();
      if (trimmedDesc.length > 240) {
        return res
          .status(400)
          .json({ message: "Description cannot exceed 240 characters." });
      }
      subCategory.description = trimmedDesc;
    }

    if (isActive !== undefined) {
      subCategory.isActive = Boolean(isActive);
    }

    await subCategory.save();

    const populated = await SubCategory.findById(subCategory._id)
      .populate("category", "name slug isActive")
      .lean();

    res.json({
      message: "Sub category updated successfully.",
      subCategory: populated,
    });
  } catch (err) {
    res
      .status(500)
      .json({ message: err.message || "Failed to update sub category." });
  }
};

export const deleteSubCategory = async (req, res) => {
  try {
    const subCategory = await SubCategory.findByIdAndDelete(req.params.id);
    if (!subCategory) {
      return res.status(404).json({ message: "Sub category not found." });
    }

    res.json({ message: "Sub category deleted successfully." });
  } catch (err) {
    res
      .status(500)
      .json({ message: err.message || "Failed to delete sub category." });
  }
};
