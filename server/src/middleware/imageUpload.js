import multer from "multer";

export const imageMimeTypes = ["image/avif", "image/gif", "image/jpeg", "image/png", "image/webp"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter(req, file, callback) {
    if (!imageMimeTypes.includes(file.mimetype)) {
      const error = new Error("Choose a supported image format (JPEG, PNG, WebP, GIF, or AVIF).");
      error.status = 400;
      return callback(error);
    }
    return callback(null, true);
  }
});

export default upload;
