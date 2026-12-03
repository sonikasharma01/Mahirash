const cloudFrontUrl = (import.meta.env.VITE_CLOUDFRONT_URL || "").replace(/\/+$/, "");

export function resolveImageUrl(image) {
  if (!image) return "";
  if (/^[a-z][a-z\d+.-]*:/i.test(image) || image.startsWith("//") || image.startsWith("/")) return image;
  if (!cloudFrontUrl) return "";
  const encodedKey = image.split("/").map(encodeURIComponent).join("/");
  return `${cloudFrontUrl}/${encodedKey}`;
}
