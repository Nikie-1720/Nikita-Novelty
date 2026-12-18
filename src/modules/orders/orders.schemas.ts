import { z } from "zod";
import {
  indianPhoneRegex,
  indianPincodeRegex,
} from "@/modules/customers/customers.schemas";

export const checkoutSchema = z.object({
  recipientName: z
    .string()
    .trim()
    .min(2, "Recipient name is required")
    .max(120),
  email: z.string().trim().email("Enter a valid email address").max(160),
  phone: z
    .string()
    .trim()
    .regex(indianPhoneRegex, "Enter a valid 10-digit Indian mobile number"),
  line1: z.string().trim().min(4, "Address line 1 is required").max(200),
  line2: z.string().trim().max(200).optional().or(z.literal("")),
  landmark: z.string().trim().max(120).optional().or(z.literal("")),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  pincode: z
    .string()
    .trim()
    .regex(indianPincodeRegex, "Enter a valid 6-digit Indian pincode"),
  customerNotes: z.string().trim().max(500).optional().or(z.literal("")),
  paymentMethod: z.enum(["UPI_QR", "CARD", "COD", "RAZORPAY"]),
  whatsappOptIn: z.boolean().optional().default(true),
});

export const cancelOrderSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, "Please provide a brief cancellation reason")
    .max(300)
    .default("Cancelled by customer"),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type CancelOrderInput = z.infer<typeof cancelOrderSchema>;
