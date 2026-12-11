import express from "express";
import {
  createRazorpayOrder,
  verifyRazorpayAndBook,
} from "../controllers/paymentController.js";

const router = express.Router();

router.post("/create-order", createRazorpayOrder);
router.post("/verify-and-book", verifyRazorpayAndBook);

export default router;
