import jwt from "jsonwebtoken";

/**
 * Authenticates admin credentials against environment variables and issues a signed JWT.
 */
export const loginAdmin = (req, res) => {
  const { identifier = "", password = "" } = req.body || {};

  const envUsername = (process.env.ADMIN_USERNAME || "").trim();
  const envEmail = (process.env.ADMIN_EMAIL || "").trim();
  const envPassword = process.env.ADMIN_PASSWORD || "";
  const jwtSecret = process.env.JWT_SECRET;

  if (!envUsername || !envPassword || !jwtSecret) {
    return res.status(500).json({ message: "Admin authentication is not configured on the server." });
  }

  const cleanIdentifier = identifier.trim().toLowerCase();
  const matchesUser =
    cleanIdentifier === envUsername.toLowerCase() ||
    (envEmail && cleanIdentifier === envEmail.toLowerCase());

  if (!cleanIdentifier || !password || !matchesUser || password !== envPassword) {
    return res.status(401).json({ message: "Incorrect username or password. Please try again." });
  }

  const adminPayload = {
    username: envUsername,
    email: envEmail,
    role: "admin",
  };

  const token = jwt.sign(adminPayload, jwtSecret, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

  res.json({
    message: "Login successful.",
    token,
    admin: adminPayload,
  });
};

/**
 * Returns the authenticated admin session details after JWT verification.
 */
export const verifyAdminSession = (req, res) => {
  res.json({
    valid: true,
    admin: {
      username: req.admin.username,
      email: req.admin.email,
      role: req.admin.role,
    },
  });
};
