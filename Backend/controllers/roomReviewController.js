import mongoose from "mongoose";
import RoomReview from "../models/RoomReview.js";
import Room from "../models/Room.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const getAllRoomReviews = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status === "draft" || req.query.status === "published") {
      filter.status = req.query.status;
    }
    if (req.query.roomId && mongoose.Types.ObjectId.isValid(req.query.roomId)) {
      filter.roomId = req.query.roomId;
    }

    const reviews = await RoomReview.find(filter)
      .populate("roomId", "title image")
      .sort({ createdAt: -1 })
      .lean();

    res.json({ reviews });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch room reviews." });
  }
};

export const getPublishedReviewsByRoom = async (req, res) => {
  try {
    const { roomId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(roomId)) {
      return res.json({ reviews: [] });
    }

    const reviews = await RoomReview.find({
      roomId,
      status: "published",
    })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ reviews });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch room reviews." });
  }
};

export const createRoomReview = async (req, res) => {
  try {
    const { roomId, name = "", email = "", rating, comment = "" } = req.body || {};

    if (!roomId || !mongoose.Types.ObjectId.isValid(roomId)) {
      return res.status(400).json({ message: "Valid room ID is required." });
    }

    const room = await Room.findById(roomId).select("title").lean();
    if (!room) {
      return res.status(404).json({ message: "Room not found." });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanComment = comment.trim();
    const numRating = Number(rating);

    if (!cleanName || cleanName.length < 2) {
      return res.status(400).json({ message: "Please enter your name (min 2 characters)." });
    }
    if (!cleanEmail || !EMAIL_RE.test(cleanEmail)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }
    if (!numRating || numRating < 1 || numRating > 5) {
      return res.status(400).json({ message: "Please select a rating between 1 and 5 stars." });
    }
    if (!cleanComment || cleanComment.length < 5) {
      return res.status(400).json({ message: "Please write a review comment (min 5 characters)." });
    }

    const duplicate = await RoomReview.findOne({
      roomId: room._id,
      email: cleanEmail,
    }).lean();

    if (duplicate) {
      return res.status(409).json({
        message: "You have already submitted a review for this room.",
      });
    }

    const review = await RoomReview.create({
      roomId: room._id,
      roomTitle: room.title,
      name: cleanName,
      email: cleanEmail,
      rating: numRating,
      comment: cleanComment,
      status: "draft",
    });

    res.status(201).json({
      message: "Thank you for your review!",
      review,
    });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({
        message: "You have already submitted a review for this room.",
      });
    }
    res.status(500).json({ message: err.message || "Failed to submit review." });
  }
};

export const updateRoomReviewStatus = async (req, res) => {
  try {
    const review = await RoomReview.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: "Review not found." });
    }

    const requested = req.body?.status;
    if (requested === "draft" || requested === "published") {
      review.status = requested;
    } else {
      review.status = review.status === "published" ? "draft" : "published";
    }

    await review.save();
    const populated = await RoomReview.findById(review._id)
      .populate("roomId", "title image")
      .lean();

    res.json({
      message: `Review ${review.status === "published" ? "published" : "moved to draft"}.`,
      review: populated,
    });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update review status." });
  }
};

export const deleteRoomReview = async (req, res) => {
  try {
    const review = await RoomReview.findByIdAndDelete(req.params.id);
    if (!review) {
      return res.status(404).json({ message: "Review not found." });
    }

    res.json({ message: "Review deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete review." });
  }
};
