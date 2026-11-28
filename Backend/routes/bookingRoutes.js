import express from "express";
import {
  getBookings,
  createBooking,
  updateBookingStatus,
  markBookingPaid,
  cancelBooking,
} from "../controllers/bookingController.js";

const router = express.Router();

router.get("/", getBookings);
router.post("/", createBooking);
router.patch("/:id/status", updateBookingStatus);
router.patch("/:id/payment", markBookingPaid);
router.patch("/:id/cancel", cancelBooking);

export default router;
