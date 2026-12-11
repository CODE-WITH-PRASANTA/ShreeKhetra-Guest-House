import express from "express";
import {
  getReviews,
  createReview,
  updateReviewStatus,
  toggleReviewFeature,
  approveAllReviews,
  replyToReview,
  deleteReview,
} from "../controllers/reviewController.js";
import { uploadReviewImage, processReviewImage } from "../middleware/upload.js";

const router = express.Router();

router.get("/", getReviews);
router.post("/", uploadReviewImage, processReviewImage, createReview);
router.patch("/approve-all", approveAllReviews);
router.patch("/:id/status", updateReviewStatus);
router.patch("/:id/feature", toggleReviewFeature);
router.patch("/:id/reply", replyToReview);
router.delete("/:id", deleteReview);

export default router;
