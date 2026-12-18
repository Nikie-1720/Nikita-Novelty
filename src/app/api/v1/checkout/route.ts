import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import {
  enforceRateLimit,
  extractClientIp,
} from "@/integrations/redis/rate-limit";
import { requireSession } from "@/modules/auth/rbac";
import { checkoutSchema } from "@/modules/orders/orders.schemas";
import { createCheckoutOrder } from "@/modules/orders/orders.service";

export async function POST(request: NextRequest) {
  try {
    await enforceRateLimit({
      key: `checkout:${extractClientIp(request.headers)}`,
      limit: 15,
      windowSeconds: 60,
    });
    await requireSession();
    const body: unknown = await request.json();
    const parsed = checkoutSchema.parse(body);
    const order = await createCheckoutOrder(parsed);

    return ok(order, undefined, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
