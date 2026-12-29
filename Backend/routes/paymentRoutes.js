import express from "express";
import {
  createRazorpayOrder,
  verifyRazorpayAndBook,
  recordFailedPayment,
} from "../controllers/paymentController.js";
import { requireUserAuth } from "../middleware/userAuth.js";

const router = express.Router();

router.post("/create-order", requireUserAuth, createRazorpayOrder);
router.post("/verify-and-book", requireUserAuth, verifyRazorpayAndBook);
router.post("/record-failed", requireUserAuth, recordFailedPayment);

export default router;
