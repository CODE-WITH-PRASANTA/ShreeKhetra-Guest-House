import Category from "../models/Category.js";

const slugify = (text = "") =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-") || `category-${Date.now()}`;

export const getCategories = async (req, res) => {
  try {
    const filter = {};
    if (req.query.active === "true") filter.isActive = true;

    const categories = await Category.find(filter).sort({ name: 1 }).lean();
    res.json({ categories });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch categories." });
  }
};

export const createCategory = async (req, res) => {
  try {
    const { name, description = "", isActive = true } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Category name is required." });
    }

    const trimmedName = name.trim();
    const slug = slugify(trimmedName);

    const existing = await Category.findOne({
      $or: [
        { slug },
        { name: { $regex: new RegExp(`^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") } },
      ],
    });

    if (existing) {
      return res.status(409).json({ message: "Category already exists." });
    }

    const category = await Category.create({
      name: trimmedName,
      slug,
      description: description.trim(),
      isActive: Boolean(isActive),
    });

    res.status(201).json({ message: "Category created successfully.", category });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to create category." });
  }
};

export const updateCategory = async (req, res) => {
  try {
    const { name, description, isActive } = req.body;
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found." });
    }

    if (name !== undefined) {
      const trimmedName = name.trim();
      if (!trimmedName) {
        return res.status(400).json({ message: "Category name cannot be empty." });
      }
      const slug = slugify(trimmedName);
      const duplicate = await Category.findOne({
        _id: { $ne: category._id },
        $or: [{ slug }, { name: trimmedName }],
      });
      if (duplicate) {
        return res.status(409).json({ message: "Another category with this name already exists." });
      }
      category.name = trimmedName;
      category.slug = slug;
    }

    if (description !== undefined) category.description = description.trim();
    if (isActive !== undefined) category.isActive = Boolean(isActive);

    await category.save();
    res.json({ message: "Category updated successfully.", category });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update category." });
  }
};

export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found." });
    }

    res.json({ message: "Category deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete category." });
  }
};
