export function notFound(req, res) {
  res.status(404).json({ message: "The requested resource was not found." });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === "MulterError") {
    const tooLarge = error.code === "LIMIT_FILE_SIZE";
    return res.status(tooLarge ? 413 : 400).json({ message: tooLarge ? "The uploaded image must be 8 MB or smaller." : "The image upload could not be processed." });
  }
  if (error.status === 502 || error.status === 503) {
    return res.status(error.status).json({ message: error.message });
  }
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: "Some information is invalid. Please check the form and try again." });
  }
  if (Number.isInteger(error.status) && error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: error.message || "Please check your request and try again." });
  }
  if (error.code === 11000) return res.status(409).json({ message: "This record already exists." });
  if (error.type === "entity.too.large") return res.status(413).json({ message: "The uploaded image is too large." });
  console.error("API request failed:", error.message);
  return res.status(500).json({ message: "We couldn't complete that request. Please try again." });
}
