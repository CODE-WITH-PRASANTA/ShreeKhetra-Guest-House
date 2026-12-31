import express from "express";
import {
  registerUser,
  loginUser,
  getCurrentUser,
  updateCurrentUser,
  getMyBookings,
  getBookingInvoicePdf,
  resetUserPassword,
  sendResetOtp,
  verifyResetOtp,
  resetPasswordWithOtp,
  getAllUsers,
  updateUserStatus,
  deleteUser,
} from "../controllers/userController.js";
import { requireUserAuth } from "../middleware/userAuth.js";
import { uploadUserAvatar, processUserAvatar } from "../middleware/upload.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", requireUserAuth, getCurrentUser);
router.put("/me", requireUserAuth, uploadUserAvatar, processUserAvatar, updateCurrentUser);
router.get("/my-bookings", requireUserAuth, getMyBookings);
router.get("/my-bookings/:id/invoice", requireUserAuth, getBookingInvoicePdf);
router.post("/reset-password", requireUserAuth, resetUserPassword);
router.post("/send-reset-otp", sendResetOtp);
router.post("/verify-reset-otp", verifyResetOtp);
router.post("/reset-password-otp", resetPasswordWithOtp);
router.get("/", getAllUsers);
router.patch("/:id/status", updateUserStatus);
router.delete("/:id", deleteUser);

export default router;
