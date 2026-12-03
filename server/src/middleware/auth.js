import jwt from "jsonwebtoken";
import User from "../models/User.js";

export async function requireAuth(req, res, next) {
  const token = req.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return res.status(401).json({ message: "Please sign in to continue." });
  if (!process.env.JWT_SECRET) return res.status(503).json({ message: "Account services are not configured." });
  let payload;
  try { payload = jwt.verify(token, process.env.JWT_SECRET); }
  catch { return res.status(401).json({ message: "Your session has expired. Please sign in again." }); }
  const user = await User.findById(payload.sub).select("-passwordHash");
  if (!user) return res.status(401).json({ message: "This account is no longer available." });
  req.user = user;
  return next();
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") return res.status(403).json({ message: "Administrator access is required." });
  return next();
}
