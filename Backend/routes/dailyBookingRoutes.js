import express from "express";
import {
  getDailyBookings,
  createDailyBooking,
  updateDailyBookingStatus,
  markDailyBookingPaid,
  cancelDailyBooking,
} from "../controllers/dailyBookingController.js";

const router = express.Router();

router.get("/", getDailyBookings);
router.post("/", createDailyBooking);
router.patch("/:id/status", updateDailyBookingStatus);
router.patch("/:id/pay", markDailyBookingPaid);
router.patch("/:id/cancel", cancelDailyBooking);

export default router;
