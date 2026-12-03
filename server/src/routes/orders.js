import { Router } from "express";
import { body, validationResult } from "express-validator";
import mongoose from "mongoose";
import crypto from "node:crypto";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
const sizeMultiplier = size => size === 30 ? .68 : size === 100 ? 1.72 : 1;
const randomOrderNumber = () => `MH-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`;

router.use(requireAuth);

router.get("/mine", async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(50).lean();
    return res.json({ orders });
  } catch (error) { return next(error); }
});

router.post("/",
  body("items").isArray({ min: 1, max: 30 }).withMessage("Your bag is empty."),
  body("items.*.product").isMongoId().withMessage("A product in your bag is no longer available."),
  body("items.*.quantity").isInt({ min: 1, max: 20 }).withMessage("Choose a valid quantity."),
  body("items.*.size").isIn([30, 50, 100]).withMessage("Choose a valid fragrance size."),
  body("shippingAddress.name").trim().isLength({ min: 2, max: 120 }).withMessage("Enter a valid recipient name."),
  body("shippingAddress.email").isEmail().normalizeEmail().withMessage("Enter a valid email address."),
  body("shippingAddress.phone").trim().matches(/^[+0-9\s()-]{10,18}$/).withMessage("Enter a valid phone number."),
  body("shippingAddress.address").trim().isLength({ min: 5, max: 240 }).withMessage("Enter a valid delivery address."),
  body("shippingAddress.city").trim().isLength({ min: 2, max: 100 }).withMessage("Enter a valid city."),
  body("shippingAddress.state").trim().isLength({ min: 2, max: 100 }).withMessage("Enter a valid state."),
  body("shippingAddress.postalCode").trim().matches(/^[1-9]\d{5}$/).withMessage("Enter a valid Indian PIN code."),
  body("paymentMethod").isIn(["cod", "razorpay"]).withMessage("Choose a valid payment method."),
  async (req, res, next) => {
    const result = validationResult(req);
    if (!result.isEmpty()) return res.status(400).json({ message: result.array()[0].msg });
    const { items, shippingAddress, paymentMethod, coupon = "" } = req.body;
    if (paymentMethod === "razorpay" && (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET)) {
      return res.status(503).json({ message: "Online payment is not configured. Please choose Cash on Delivery." });
    }
    const reserved = [];
    try {
      const quantities = new Map();
      for (const item of items) quantities.set(item.product, (quantities.get(item.product) || 0) + item.quantity);
      const productIds = [...quantities.keys()];
      const products = await Product.find({ _id: { $in: productIds } }).lean();
      if (products.length !== productIds.length) return res.status(400).json({ message: "A fragrance in your bag is no longer available." });

      const orderItems = products.map(product => {
        const requestItems = items.filter(item => item.product === String(product._id));
        return requestItems.map(item => ({
          product: product._id,
          name: product.name,
          image: product.image,
          quantity: item.quantity,
          size: item.size,
          price: Math.round(product.price * sizeMultiplier(item.size))
        }));
      }).flat();
      for (const [productId, quantity] of quantities) {
        const updated = await Product.findOneAndUpdate(
          { _id: productId, stock: { $gte: quantity } },
          { $inc: { stock: -quantity } },
          { new: true }
        );
        if (!updated) throw Object.assign(new Error("One or more fragrances are out of stock."), { status: 409 });
        reserved.push([productId, quantity]);
      }

      const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const discount = coupon.trim().toUpperCase() === "MAHIRASH10" ? Math.round(subtotal * .1) : 0;
      const delivery = subtotal - discount >= 8000 ? 0 : 99;
      const order = await Order.create({
        orderNumber: randomOrderNumber(),
        user: req.user.id,
        items: orderItems,
        shippingAddress,
        paymentMethod,
        coupon: discount ? "MAHIRASH10" : "",
        subtotal,
        discount,
        delivery,
        total: subtotal - discount + delivery
      });
      return res.status(201).json({ order });
    } catch (error) {
      await Promise.all(reserved.map(([productId, quantity]) => Product.updateOne({ _id: productId }, { $inc: { stock: quantity } })));
      return next(error);
    }
  }
);

export default router;
