import { Router } from "express";
import mongoose from "mongoose";
import Product from "../models/Product.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const { category, brand, gender, search, minPrice, maxPrice, sort = "popular" } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (brand) filter.brand = brand;
    if (gender) filter.gender = gender;
    if (search) filter.$text = { $search: String(search).slice(0, 100) };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    const sorts = { popular: { popularity: 1 }, newest: { createdAt: -1 }, "price-low": { price: 1 }, "price-high": { price: -1 } };
    const products = await Product.find(filter).sort(sorts[sort] || sorts.popular).limit(100).lean();
    return res.json({ products });
  } catch (error) { return next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const selector = mongoose.isValidObjectId(req.params.id)
      ? { _id: req.params.id }
      : { slug: req.params.id };
    const product = await Product.findOne(selector).lean();
    if (!product) return res.status(404).json({ message: "We couldn't find that fragrance." });
    return res.json({ product });
  } catch (error) { return next(error); }
});

export default router;
