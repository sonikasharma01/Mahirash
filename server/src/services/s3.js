
import { randomUUID } from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: process.env.AWS_REGION || "ap-south-1"
});

const extensions = {
  "image/avif": "avif",
  "image/gif": "gif",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp"
};

export async function uploadToS3(file) {
  const bucket = process.env.S3_ORIGINAL_BUCKET;
  if (!bucket) {
    const error = new Error("Image storage is not configured.");
    error.status = 503;
    throw error;
  }

  const key = `uploads/${randomUUID()}.${extensions[file.mimetype]}`;
  try {
    await s3.send(new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: file.buffer,
      ContentLength: file.size,
      ContentType: file.mimetype
    }));
  } catch (cause) {
    console.error("S3 image upload failed:", cause.message);
    const error = new Error("Image upload failed. Please try again.");
    error.status = 502;
    throw error;
  }

  return { key, contentType: file.mimetype, size: file.size };
}

export default s3;

