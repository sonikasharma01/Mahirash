import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 140 },
  slug: { type: String, required: true, unique: true, lowercase: true, index: true },
  brand: { type: String, default: "Mahirash", trim: true },
  category: { type: String, required: true, enum: ["Floral", "Luxury", "Oud", "Everyday", "Woody"] },
  gender: { type: String, required: true, enum: ["Women", "Men", "Unisex"] },
  price: { type: Number, required: true, min: 1 },
  originalPrice: { type: Number, default: null, min: 0 },
  rating: { type: Number, default: 4.8, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0, min: 0 },
  popularity: { type: Number, default: 99 },
  isNewArrival: { type: Boolean, default: false },
  image: { type: String, required: true, maxlength: 2_000_000 },
  imageContentType: { type: String, enum: ["image/avif", "image/gif", "image/jpeg", "image/png", "image/webp"] },
  imageSize: { type: Number, min: 1, max: 8 * 1024 * 1024 },
  description: { type: String, required: true, trim: true, maxlength: 2_000 },
  notes: {
    top: { type: String, trim: true, maxlength: 250 },
    heart: { type: String, trim: true, maxlength: 250 },
    base: { type: String, trim: true, maxlength: 250 }
  },
  sizes: { type: [Number], default: [30, 50, 100] },
  stock: { type: Number, default: 0, min: 0 }
}, { timestamps: true, bufferCommands: false });

productSchema.index({ name: "text", description: "text", category: "text", brand: "text" });

export default mongoose.model("Product", productSchema);
