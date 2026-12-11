import Review from "../models/Review.js";
import { removeUploadedFile } from "../middleware/upload.js";

export const getReviews = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== "all") {
      filter.status = req.query.status;
    }
    if (req.query.featured === "true") {
      filter.featured = true;
    }

    const reviews = await Review.find(filter)
      .sort({ date: -1, createdAt: -1 })
      .lean();
    res.json({ reviews });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch reviews." });
  }
};

export const createReview = async (req, res) => {
  try {
    const {
      name,
      room = "Guest Stay",
      role = "Verified Guest",
      location = "",
      date,
      rating,
      comment,
      status = "pending",
      featured = false,
    } = req.body;

    if (!name?.trim() || !comment?.trim()) {
      if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
      return res.status(400).json({ message: "Name and comment are required." });
    }

    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
      return res.status(400).json({ message: "Rating must be between 1 and 5." });
    }

    const validStatus = ["pending", "approved", "hidden"].includes(status)
      ? status
      : "pending";

    const escapeRx = (s = "") => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const duplicate = await Review.findOne({
      name: { $regex: new RegExp(`^${escapeRx(name.trim())}$`, "i") },
      comment: { $regex: new RegExp(`^${escapeRx(comment.trim())}$`, "i") },
    }).lean();

    if (duplicate) {
      if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
      return res.status(409).json({
        message: "You have already submitted this testimonial.",
      });
    }

    const review = await Review.create({
      name: name.trim(),
      room: room.trim() || "Guest Stay",
      role: role.trim() || "Verified Guest",
      location: location.trim(),
      date: date || new Date().toISOString().slice(0, 10),
      rating: numericRating,
      comment: comment.trim(),
      photo: req.uploadedImagePath || "",
      status: validStatus,
      featured: validStatus === "approved" && Boolean(featured === true || featured === "true"),
    });

    res.status(201).json({ message: "Review saved successfully.", review });
  } catch (err) {
    if (req.uploadedImagePath) removeUploadedFile(req.uploadedImagePath);
    res.status(500).json({ message: err.message || "Failed to create review." });
  }
};

export const updateReviewStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!["pending", "approved", "hidden"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value." });
    }

    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: "Review not found." });
    }

    review.status = status;
    if (status !== "approved") review.featured = false;
    await review.save();

    res.json({ message: "Review status updated.", review });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update status." });
  }
};

export const toggleReviewFeature = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: "Review not found." });
    }

    review.featured = !review.featured;
    await review.save();

    res.json({
      message: review.featured
        ? "Review featured on the website."
        : "Removed from featured.",
      review,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update feature flag." });
  }
};

export const approveAllReviews = async (_req, res) => {
  try {
    const result = await Review.updateMany(
      { status: "pending" },
      { $set: { status: "approved" } }
    );
    res.json({
      message: `${result.modifiedCount} reviews approved.`,
      modifiedCount: result.modifiedCount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to approve all reviews." });
  }
};

export const replyToReview = async (req, res) => {
  try {
    const { reply = "" } = req.body;
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: "Review not found." });
    }

    review.reply = reply.trim();
    await review.save();

    res.json({
      message: review.reply ? "Reply saved." : "Reply removed.",
      review,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update reply." });
  }
};

export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      return res.status(404).json({ message: "Review not found." });
    }

    removeUploadedFile(review.photo);
    res.json({ message: "Review deleted." });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete review." });
  }
};
