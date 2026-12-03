import mongoose from "mongoose";

export function requireDatabase(req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: "Store data is unavailable until MongoDB is connected." });
  }
  return next();
}
