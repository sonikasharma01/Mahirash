import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import { rateLimit } from "express-rate-limit";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import orderRoutes from "./routes/orders.js";
import adminRoutes from "./routes/admin.js";
import paymentRoutes from "./routes/payments.js";
import newsletterRoutes from "./routes/newsletter.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import { requireDatabase } from "./middleware/database.js";

const app = express();
const port = Number(process.env.PORT) || 5000;

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  methods: ["GET", "POST", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json({ limit: "3mb" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: "draft-7", legacyHeaders: false }));
app.use("/api", rateLimit({ windowMs: 60 * 1000, limit: 180, standardHeaders: "draft-7", legacyHeaders: false }));
app.use("/api/newsletter", rateLimit({ windowMs: 60 * 60 * 1000, limit: 8, standardHeaders: "draft-7", legacyHeaders: false }));

app.get("/api/health", (req, res) => res.json({
  status: "ok",
  database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  payments: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)
}));
app.use("/api/auth", requireDatabase, authRoutes);
app.use("/api/products", requireDatabase, productRoutes);
app.use("/api/orders", requireDatabase, orderRoutes);
app.use("/api/admin", requireDatabase, adminRoutes);
app.use("/api/payments", requireDatabase, paymentRoutes);
app.use("/api/newsletter", requireDatabase, newsletterRoutes);
app.use(notFound);
app.use(errorHandler);

const server = app.listen(port, () => {
  console.info(`Mahirash API listening on http://localhost:${port}`);
  if (!process.env.JWT_SECRET) console.warn("JWT_SECRET is unset; account endpoints will remain unavailable.");
  if (!process.env.MONGODB_URI) console.warn("MONGODB_URI is unset; catalog, orders, and admin endpoints will remain unavailable.");
});

if (process.env.MONGODB_URI) {
  mongoose.connect(process.env.MONGODB_URI).then(() => {
    console.info("Mahirash MongoDB connected.");
  }).catch(error => {
    console.error("MongoDB connection failed:", error.message);
  });
}

function shutdown() {
  server.close(() => mongoose.disconnect().finally(() => process.exit(0)));
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
