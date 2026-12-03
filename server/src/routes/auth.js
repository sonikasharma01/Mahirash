import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import { body, validationResult } from "express-validator";
import User from "../models/User.js";
import { requireAuth } from "../middleware/auth.js";
import Product from "../models/Product.js";

const router = Router();

function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) return res.status(400).json({ message: result.array()[0].msg });
  return next();
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role, addresses: user.addresses || [] };
}

function issueToken(user, res) {
  if (!process.env.JWT_SECRET) return res.status(503).json({ message: "Account services are not configured." });
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
  return res.json({ token, user: publicUser(user) });
}

router.post("/register",
  body("name").trim().isLength({ min: 2, max: 120 }).withMessage("Enter your name."),
  body("email").isEmail().normalizeEmail().withMessage("Enter a valid email address."),
  body("password").isLength({ min: 8, max: 72 }).withMessage("Password must be at least 8 characters."),
  validate,
  async (req, res, next) => {
    try {
      const { name, email, password } = req.body;
      const existing = await User.exists({ email });
      if (existing) return res.status(409).json({ message: "An account with this email already exists." });
      const passwordHash = await bcrypt.hash(password, 12);
      const user = await User.create({ name, email, passwordHash });
      return issueToken(user, res);
    } catch (error) { return next(error); }
  }
);

router.post("/login",
  body("email").isEmail().normalizeEmail().withMessage("Enter a valid email address."),
  body("password").isLength({ min: 1, max: 72 }).withMessage("Enter your password."),
  validate,
  async (req, res, next) => {
    try {
      const user = await User.findOne({ email: req.body.email }).select("+passwordHash");
      const valid = user && await bcrypt.compare(req.body.password, user.passwordHash);
      if (!valid) return res.status(401).json({ message: "Email or password doesn't match." });
      return issueToken(user, res);
    } catch (error) { return next(error); }
  }
);

router.get("/me", requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

router.get("/wishlist", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate("wishlist").select("wishlist");
    return res.json({ products: user.wishlist });
  } catch (error) { return next(error); }
});

router.put("/wishlist", requireAuth,
  body("productIds").isArray({ max: 100 }).withMessage("Wishlist is invalid."),
  body("productIds.*").isMongoId().withMessage("Wishlist contains an invalid fragrance."),
  validate,
  async (req, res, next) => {
    try {
      const productIds = [...new Set(req.body.productIds)];
      const products = await Product.find({ _id: { $in: productIds } }).select("_id");
      if (products.length !== productIds.length) return res.status(400).json({ message: "A saved fragrance is no longer available." });
      await User.updateOne({ _id: req.user.id }, { $set: { wishlist: productIds } });
      return res.json({ message: "Wishlist saved.", productIds });
    } catch (error) { return next(error); }
  }
);

router.post("/addresses", requireAuth,
  body("name").trim().isLength({ min: 2, max: 120 }).withMessage("Enter a recipient name."),
  body("phone").trim().matches(/^[+0-9\s()-]{10,18}$/).withMessage("Enter a valid phone number."),
  body("address").trim().isLength({ min: 5, max: 240 }).withMessage("Enter a full street address."),
  body("city").trim().isLength({ min: 2, max: 100 }).withMessage("Enter a valid city."),
  body("state").trim().isLength({ min: 2, max: 100 }).withMessage("Enter a valid state."),
  body("postalCode").trim().matches(/^[1-9]\d{5}$/).withMessage("Enter a valid Indian PIN code."),
  validate,
  async (req, res, next) => {
    try {
      const user = await User.findById(req.user.id);
      user.addresses.push({ ...req.body, isDefault: user.addresses.length === 0 });
      await user.save();
      return res.status(201).json({ addresses: user.addresses });
    } catch (error) { return next(error); }
  }
);

router.delete("/addresses/:id", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    const address = user.addresses.id(req.params.id);
    if (!address) return res.status(404).json({ message: "Saved address not found." });
    address.deleteOne();
    await user.save();
    return res.json({ addresses: user.addresses });
  } catch (error) { return next(error); }
});

router.post("/forgot-password",
  body("email").isEmail().normalizeEmail().withMessage("Enter a valid email address."),
  validate,
  async (req, res, next) => {
    try {
      const { RESEND_API_KEY, EMAIL_FROM } = process.env;
      if (!RESEND_API_KEY || !EMAIL_FROM) {
        return res.status(503).json({ message: "Password reset email is not configured for this store yet." });
      }
      const user = await User.findOne({ email: req.body.email });
      if (user) {
        const token = crypto.randomBytes(32).toString("hex");
        user.resetTokenHash = crypto.createHash("sha256").update(token).digest("hex");
        user.resetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
        await user.save();
        const resetUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/reset-password?token=${token}&email=${encodeURIComponent(user.email)}`;
        try {
          const response = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              from: EMAIL_FROM,
              to: [user.email],
              subject: "Reset your Mahirash password",
              text: `Use this link within 30 minutes to reset your password: ${resetUrl}`
            })
          });
          if (!response.ok) throw new Error("Reset email could not be sent.");
        } catch (error) {
          user.resetTokenHash = undefined;
          user.resetExpiresAt = undefined;
          await user.save();
          return next(error);
        }
      }
      return res.json({ message: "If an account exists for that email, a reset link is on its way." });
    } catch (error) { return next(error); }
  }
);

router.post("/reset-password",
  body("email").isEmail().normalizeEmail().withMessage("Enter a valid email address."),
  body("token").isHexadecimal().isLength({ min: 64, max: 64 }).withMessage("This reset link is invalid."),
  body("password").isLength({ min: 8, max: 72 }).withMessage("Password must be at least 8 characters."),
  validate,
  async (req, res, next) => {
    try {
      const tokenHash = crypto.createHash("sha256").update(req.body.token).digest("hex");
      const user = await User.findOne({
        email: req.body.email,
        resetTokenHash: tokenHash,
        resetExpiresAt: { $gt: new Date() }
      }).select("+resetTokenHash +resetExpiresAt");
      if (!user) return res.status(400).json({ message: "This reset link has expired or is invalid. Request a new one." });
      user.passwordHash = await bcrypt.hash(req.body.password, 12);
      user.resetTokenHash = undefined;
      user.resetExpiresAt = undefined;
      await user.save();
      return res.json({ message: "Your password has been updated. You can sign in now." });
    } catch (error) { return next(error); }
  }
);

export default router;
