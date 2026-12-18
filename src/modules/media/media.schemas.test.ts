import { describe, expect, it } from "vitest";
import { signUploadSchema } from "./media.schemas";

describe("media upload validation schema", () => {
  it("allows valid image MIME types within 5 MB", () => {
    const parsed = signUploadSchema.parse({
      folder: "products",
      mimeType: "image/webp",
      fileSizeBytes: 1024 * 500,
    });
    expect(parsed.mimeType).toBe("image/webp");
  });

  it("rejects disallowed MIME types and oversized files", () => {
    expect(() =>
      signUploadSchema.parse({
        folder: "products",
        mimeType: "application/pdf",
        fileSizeBytes: 1024,
      })
    ).toThrow();

    expect(() =>
      signUploadSchema.parse({
        folder: "products",
        mimeType: "image/jpeg",
        fileSizeBytes: 10 * 1024 * 1024,
      })
    ).toThrow();
  });
});
