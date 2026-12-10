import express from "express";
import { loginAdmin, verifyAdminSession } from "../controllers/authController.js";
import { verifyAdminToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/login", loginAdmin);
router.get("/verify", verifyAdminToken, verifyAdminSession);

export default router;
