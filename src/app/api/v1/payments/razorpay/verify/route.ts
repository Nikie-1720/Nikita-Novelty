import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import {
  enforceRateLimit,
  extractClientIp,
} from "@/integrations/redis/rate-limit";
import { requireSession } from "@/modules/auth/rbac";
import { razorpayVerifySchema } from "@/modules/payments/payments.schemas";
import { verifyAndCaptureRazorpayPayment } from "@/modules/payments/payments.service";

export async function POST(request: NextRequest) {
  try {
    await enforceRateLimit({
      key: `rzp_verify:${extractClientIp(request.headers)}`,
      limit: 20,
      windowSeconds: 60,
    });
    await requireSession();
    const body: unknown = await request.json();
    const parsed = razorpayVerifySchema.parse(body);
    const result = await verifyAndCaptureRazorpayPayment(parsed);
    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
