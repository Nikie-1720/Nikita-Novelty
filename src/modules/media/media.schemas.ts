import { z } from "zod";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export const signUploadSchema = z.object({
  folder: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_/-]{1,64}$/, "Invalid upload folder")
    .default("products"),
  mimeType: z.enum(ALLOWED_IMAGE_MIME_TYPES, {
    message: "Only JPEG, PNG, WEBP, or AVIF images are allowed",
  }),
  fileSizeBytes: z
    .number()
    .int()
    .min(1, "File cannot be empty")
    .max(MAX_IMAGE_BYTES, "Image must be 5 MB or smaller"),
});

export type SignUploadInput = z.infer<typeof signUploadSchema>;
