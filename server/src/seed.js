import "dotenv/config";
import mongoose from "mongoose";
import Product from "./models/Product.js";
import { demoProducts } from "../../src/data/products.js";

if (!process.env.MONGODB_URI) {
  console.error("Set MONGODB_URI in .env before seeding the catalog.");
  process.exitCode = 1;
} else {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    for (const product of demoProducts) {
      const { _id, ...fields } = product;
      const slug = product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      await Product.updateOne({ slug }, { $setOnInsert: { ...fields, slug } }, { upsert: true });
    }
    console.info(`Seeded ${demoProducts.length} Mahirash fragrances.`);
  } catch (error) {
    console.error("Catalog seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
