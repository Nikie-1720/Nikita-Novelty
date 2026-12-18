import { z } from "zod";

export const contactEnquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{7,20}$/, "Please enter a valid phone number")
    .optional()
    .or(z.literal("")),
  subject: z.string().trim().min(3, "Please enter a subject").max(180),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters")
    .max(2000),
  productId: z.string().uuid().optional(),
});

export type ContactEnquiryInput = z.infer<typeof contactEnquirySchema>;
