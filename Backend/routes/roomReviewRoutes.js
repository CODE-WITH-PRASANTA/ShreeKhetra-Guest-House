import express from "express";
import {
  getAllRoomReviews,
  getPublishedReviewsByRoom,
  createRoomReview,
  updateRoomReviewStatus,
  deleteRoomReview,
} from "../controllers/roomReviewController.js";

const router = express.Router();

router.get("/", getAllRoomReviews);
router.get("/room/:roomId", getPublishedReviewsByRoom);
router.post("/", createRoomReview);
router.patch("/:id/status", updateRoomReviewStatus);
router.delete("/:id", deleteRoomReview);

export default router;
