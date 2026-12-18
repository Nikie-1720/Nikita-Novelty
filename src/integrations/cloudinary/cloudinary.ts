import "server-only";
import { createHash } from "crypto";
import { AppError } from "@/lib/errors";

export interface CloudinarySignedParams {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
  uploadUrl: string;
}

/**
 * Generates a server-signed Cloudinary upload signature without exposing API secrets.
 */
export function createCloudinaryUploadSignature(
  folder: string
): CloudinarySignedParams {
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new AppError(
      "Cloudinary credentials are not configured in environment variables.",
      503,
      "CLOUDINARY_NOT_CONFIGURED"
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const safeFolder = `boutique/${folder.replace(/^\/+|\/+$/g, "")}`;

  // Cloudinary signs alphabetically sorted params + apiSecret using SHA-1
  const paramsToSign = `folder=${safeFolder}&timestamp=${timestamp}${apiSecret}`;
  const signature = createHash("sha1").update(paramsToSign).digest("hex");

  return {
    cloudName,
    apiKey,
    timestamp,
    folder: safeFolder,
    signature,
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
  };
}
