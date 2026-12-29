import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const requireUserAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

    if (!token) {
      return res.status(401).json({ message: "Please login to continue your booking." });
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      return res.status(500).json({ message: "Server authentication is not configured." });
    }

    const decoded = jwt.verify(token, jwtSecret);
    if (!decoded?.userId) {
      return res.status(401).json({ message: "Invalid session. Please login again." });
    }

    const user = await User.findById(decoded.userId).lean();
    if (!user) {
      return res.status(401).json({ message: "Account not found. Please login again." });
    }

    if (user.status === "Blocked") {
      return res.status(403).json({ message: "Your account has been blocked." });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Session expired. Please login again." });
  }
};
