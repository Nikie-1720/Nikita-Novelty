import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import {
  enforceRateLimit,
  extractClientIp,
} from "@/integrations/redis/rate-limit";
import { requireSession } from "@/modules/auth/rbac";
import { directPaymentConfirmSchema } from "@/modules/payments/payments.schemas";
import { confirmDirectOrderPayment } from "@/modules/payments/payments.service";

export async function POST(request: NextRequest) {
  try {
    await enforceRateLimit({
      key: `direct_pay:${extractClientIp(request.headers)}`,
      limit: 25,
      windowSeconds: 60,
    });
    await requireSession();
    const body: unknown = await request.json();
    const parsed = directPaymentConfirmSchema.parse(body);
    const result = await confirmDirectOrderPayment(parsed);
    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
