import { Router } from "express";
import { body, validationResult } from "express-validator";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import upload, { imageMimeTypes } from "../middleware/imageUpload.js";
import { uploadToS3 } from "../services/s3.js";

const router = Router();
router.use(requireAuth, requireAdmin);

function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) return res.status(400).json({ message: result.array()[0].msg });
  return next();
}

const productValidation = [
  body("name").trim().isLength({ min: 2, max: 140 }).withMessage("Enter a product name."),
  body("category").isIn(["Floral", "Luxury", "Oud", "Everyday", "Woody"]).withMessage("Choose a valid fragrance family."),
  body("gender").isIn(["Women", "Men", "Unisex"]).withMessage("Choose a valid audience."),
  body("price").isInt({ min: 1, max: 1_000_000 }).withMessage("Enter a valid INR price."),
  body("stock").optional().isInt({ min: 0, max: 100_000 }).withMessage("Enter valid stock."),
  body("image").isLength({ min: 1, max: 2_000_000 }).withMessage("An image URL or data image is required."),
  body("description").trim().isLength({ min: 5, max: 2_000 }).withMessage("Add a short product description.")
];

const imageMetadataValidation = [
  body("imageContentType").optional({ nullable: true }).isIn(imageMimeTypes).withMessage("Choose a supported image format."),
  body("imageSize").optional({ nullable: true }).isInt({ min: 1, max: 8 * 1024 * 1024 }).withMessage("Image size must be 8 MB or less.")
];

function slugify(value) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

router.get("/overview", async (req, res, next) => {
  try {
    const [sales, totalOrders, totalCustomers, totalProducts] = await Promise.all([
      Order.aggregate([{ $match: { status: { $ne: "cancelled" }, paymentStatus: { $ne: "failed" } } }, { $group: { _id: null, total: { $sum: "$total" } } }]),
      Order.countDocuments(),
      User.countDocuments({ role: "customer" }),
      Product.countDocuments()
    ]);
    return res.json({ totalSales: sales[0]?.total || 0, totalOrders, totalCustomers, totalProducts });
  } catch (error) { return next(error); }
});

router.get("/orders", async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).limit(100).lean();
    return res.json({ orders });
  } catch (error) { return next(error); }
});

router.patch("/orders/:id",
  body("status").isIn(["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"]).withMessage("Choose a valid order status."),
  validate,
  async (req, res, next) => {
    try {
      const order = await Order.findById(req.params.id);
      if (!order) return res.status(404).json({ message: "Order not found." });
      if (order.status === "cancelled" && req.body.status !== "cancelled") return res.status(409).json({ message: "Cancelled orders cannot be reopened." });
      if (req.body.status === "cancelled" && order.status !== "cancelled") {
        for (const item of order.items) await Product.updateOne({ _id: item.product }, { $inc: { stock: item.quantity } });
      }
      order.status = req.body.status;
      await order.save();
      return res.json({ order });
    } catch (error) { return next(error); }
  }
);

router.get("/customers", async (req, res, next) => {
  try {
    const customers = await User.aggregate([
      { $match: { role: "customer" } },
      { $lookup: { from: "orders", localField: "_id", foreignField: "user", as: "orders" } },
      { $project: { name: 1, email: 1, createdAt: 1, orderCount: { $size: "$orders" } } },
      { $sort: { createdAt: -1 } },
      { $limit: 100 }
    ]);
    return res.json({ customers });
  } catch (error) { return next(error); }
});

router.get("/products", async (req, res, next) => {
  try { return res.json({ products: await Product.find().sort({ createdAt: -1 }).limit(300).lean() }); }
  catch (error) { return next(error); }
});

router.post("/products/upload", upload.single("image"), async (req, res, next) => {
  if (!req.file) return res.status(400).json({ message: "Choose an image to upload." });
  try {
    return res.status(201).json({ image: await uploadToS3(req.file) });
  } catch (error) { return next(error); }
});

router.post("/products", [...productValidation, ...imageMetadataValidation], validate, async (req, res, next) => {
  try {
    const { name, category, gender, price, originalPrice, image, imageContentType, imageSize, description, stock = 0, notes = {} } = req.body;
    const product = await Product.create({
      name, slug: slugify(name), category, gender, price, originalPrice, image, imageContentType, imageSize, description, stock, notes
    });
    return res.status(201).json({ product });
  } catch (error) { return next(error); }
});

router.patch("/products/:id",
  body("price").optional().isInt({ min: 1, max: 1_000_000 }).withMessage("Enter a valid INR price."),
  body("stock").optional().isInt({ min: 0, max: 100_000 }).withMessage("Enter valid stock."),
  body("category").optional().isIn(["Floral", "Luxury", "Oud", "Everyday", "Woody"]),
  body("gender").optional().isIn(["Women", "Men", "Unisex"]),
  body("image").optional().isLength({ min: 1, max: 2_000_000 }).withMessage("An image URL or object key is required."),
  ...imageMetadataValidation,
  validate,
  async (req, res, next) => {
    try {
      const allowed = ["name", "category", "gender", "price", "originalPrice", "image", "imageContentType", "imageSize", "description", "stock", "notes", "isNewArrival", "popularity"];
      const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
      const product = await Product.findByIdAndUpdate(req.params.id, { $set: updates }, { new: true, runValidators: true });
      if (!product) return res.status(404).json({ message: "Fragrance not found." });
      return res.json({ product });
    } catch (error) { return next(error); }
  }
);

router.delete("/products/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid product ID." });
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Fragrance not found." });
    return res.json({ message: "Fragrance removed from the catalog." });
  } catch (error) { return next(error); }
});

export default router;
