import { z } from "zod";

export const indianPhoneRegex = /^(?:(?:\+|0{0,2})91[\-\s]?|0)?[6-9]\d{9}$/;
export const indianPincodeRegex = /^[1-9][0-9]{5}$/;

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (
    digits.length === 12 &&
    digits.startsWith("91") &&
    /^[6-9]/.test(digits.slice(2))
  ) {
    return digits.slice(2);
  }
  if (
    digits.length === 11 &&
    digits.startsWith("0") &&
    /^[6-9]/.test(digits.slice(1))
  ) {
    return digits.slice(1);
  }
  return digits;
}

export const indianPhoneSchema = z
  .string()
  .trim()
  .transform((val) => val.replace(/[\s\-()]/g, ""))
  .refine(
    (val) => /^(?:\+?91|0)?[6-9]\d{9}$/.test(val),
    "Enter a valid 10-digit Indian mobile number"
  )
  .transform((val) => normalizeIndianPhone(val));

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  phone: indianPhoneSchema.optional().or(z.literal("")),
  whatsappOptIn: z.boolean().optional(),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(40).default("Home"),
  recipientName: z
    .string()
    .trim()
    .min(2, "Recipient name is required")
    .max(120),
  phone: indianPhoneSchema,
  line1: z.string().trim().min(4, "Address line 1 is required").max(200),
  line2: z.string().trim().max(200).optional().or(z.literal("")),
  landmark: z.string().trim().max(120).optional().or(z.literal("")),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  pincode: z
    .string()
    .trim()
    .regex(indianPincodeRegex, "Enter a valid 6-digit Indian pincode"),
  country: z.string().trim().length(2).default("IN"),
  isDefault: z.boolean().default(false),
});

export const wishlistToggleSchema = z.object({
  productId: z.string().uuid("Invalid product ID"),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type AddressInput = z.infer<typeof addressSchema>;
