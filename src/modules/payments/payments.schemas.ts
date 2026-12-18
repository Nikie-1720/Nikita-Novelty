import { z } from "zod";

export const razorpayVerifySchema = z.object({
  orderNumber: z.string().trim().min(4).max(60),
  razorpay_order_id: z.string().trim().min(4).max(120),
  razorpay_payment_id: z.string().trim().min(4).max(120),
  razorpay_signature: z.string().trim().min(16).max(256),
});

export const razorpayOrderRequestSchema = z.object({
  orderNumber: z.string().trim().min(4).max(60),
});

export const razorpayFailureSchema = z.object({
  orderNumber: z.string().trim().min(4).max(60),
  razorpay_order_id: z.string().trim().max(120).optional(),
  razorpay_payment_id: z.string().trim().max(120).optional(),
  code: z.string().trim().max(80).optional(),
  description: z.string().trim().max(300).optional(),
});

export const directPaymentConfirmSchema = z.discriminatedUnion("mode", [
  z.object({
    orderNumber: z.string().trim().min(4).max(60),
    mode: z.literal("UPI_QR"),
    utrReference: z
      .string()
      .trim()
      .regex(
        /^[A-Za-z0-9-]{6,36}$/,
        "Enter a valid 6–36 character UPI Transaction / UTR reference"
      ),
  }),
  z.object({
    orderNumber: z.string().trim().min(4).max(60),
    mode: z.literal("CARD"),
    cardLast4: z.string().trim().regex(/^[0-9]{4}$/, "Enter last 4 digits"),
    cardBrand: z.string().trim().min(2).max(24).default("Card"),
    cardHolderName: z.string().trim().min(2).max(120),
  }),
  z.object({
    orderNumber: z.string().trim().min(4).max(60),
    mode: z.literal("COD"),
  }),
]);

export const adminRefundSchema = z.object({
  amountPaise: z.number().int().min(100, "Minimum refund is ₹1").optional(),
  reason: z.string().trim().min(3, "Refund reason is required").max(300),
});

export type RazorpayVerifyInput = z.infer<typeof razorpayVerifySchema>;
export type RazorpayOrderRequestInput = z.infer<
  typeof razorpayOrderRequestSchema
>;
export type RazorpayFailureInput = z.infer<typeof razorpayFailureSchema>;
export type DirectPaymentConfirmInput = z.infer<
  typeof directPaymentConfirmSchema
>;
export type AdminRefundInput = z.infer<typeof adminRefundSchema>;
