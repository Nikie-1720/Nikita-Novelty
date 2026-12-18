import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import {
  enforceRateLimit,
  extractClientIp,
} from "@/integrations/redis/rate-limit";
import { requireSession } from "@/modules/auth/rbac";
import { razorpayFailureSchema } from "@/modules/payments/payments.schemas";
import { recordRazorpayPaymentFailure } from "@/modules/payments/payments.service";

export async function POST(request: NextRequest) {
  try {
    await enforceRateLimit({
      key: `rzp_fail:${extractClientIp(request.headers)}`,
      limit: 30,
      windowSeconds: 60,
    });
    await requireSession();
    const body: unknown = await request.json();
    const parsed = razorpayFailureSchema.parse(body);
    const result = await recordRazorpayPaymentFailure(parsed);
    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
