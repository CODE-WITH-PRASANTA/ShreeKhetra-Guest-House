import Coupon from "../models/Coupon.js";

export const getCoupons = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== "All") {
      filter.status = req.query.status;
    }

    const coupons = await Coupon.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ coupons });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch coupons." });
  }
};

export const createCoupon = async (req, res) => {
  try {
    const {
      code,
      title,
      description = "",
      type = "Percentage",
      discount,
      minBooking = "₹0",
      usage = 0,
      limit,
      expiry,
      status = "Active",
      color = "purple",
    } = req.body;

    if (!code?.trim() || !title?.trim() || !discount?.toString().trim() || !limit || !expiry?.trim()) {
      return res.status(400).json({
        message: "Code, title, discount, limit, and expiry are required.",
      });
    }

    const cleanCode = code.trim().toUpperCase();
    const existing = await Coupon.findOne({ code: cleanCode }).select("_id").lean();
    if (existing) {
      return res.status(409).json({ message: "Coupon code already exists." });
    }

    const coupon = await Coupon.create({
      code: cleanCode,
      title: title.trim(),
      description: description.trim(),
      type: type === "Flat" ? "Flat" : "Percentage",
      discount: discount.toString().trim(),
      minBooking: minBooking.toString().trim() || "₹0",
      usage: Math.max(0, Number(usage) || 0),
      limit: Math.max(1, Number(limit) || 1),
      expiry: expiry.trim(),
      status: status === "Expired" ? "Expired" : "Active",
      color: ["purple", "orange", "green", "blue"].includes(color) ? color : "purple",
    });

    res.status(201).json({ message: "Coupon created successfully.", coupon });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to create coupon." });
  }
};

export const updateCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);
    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found." });
    }

    const {
      code,
      title,
      description,
      type,
      discount,
      minBooking,
      usage,
      limit,
      expiry,
      status,
      color,
    } = req.body;

    if (code !== undefined) {
      const cleanCode = code.trim().toUpperCase();
      if (!cleanCode) {
        return res.status(400).json({ message: "Coupon code cannot be empty." });
      }
      const duplicate = await Coupon.findOne({
        _id: { $ne: coupon._id },
        code: cleanCode,
      });
      if (duplicate) {
        return res.status(409).json({ message: "Coupon code already exists." });
      }
      coupon.code = cleanCode;
    }

    if (title !== undefined) coupon.title = title.trim();
    if (description !== undefined) coupon.description = description.trim();
    if (type !== undefined) coupon.type = type === "Flat" ? "Flat" : "Percentage";
    if (discount !== undefined) coupon.discount = discount.toString().trim();
    if (minBooking !== undefined) coupon.minBooking = minBooking.toString().trim();
    if (usage !== undefined) coupon.usage = Math.max(0, Number(usage) || 0);
    if (limit !== undefined) coupon.limit = Math.max(1, Number(limit) || 1);
    if (expiry !== undefined) coupon.expiry = expiry.trim();
    if (status !== undefined) coupon.status = status === "Expired" ? "Expired" : "Active";
    if (color !== undefined && ["purple", "orange", "green", "blue"].includes(color)) {
      coupon.color = color;
    }

    await coupon.save();
    res.json({ message: "Coupon updated successfully.", coupon });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update coupon." });
  }
};

export const deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) {
      return res.status(404).json({ message: "Coupon not found." });
    }

    res.json({ message: "Coupon deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete coupon." });
  }
};
