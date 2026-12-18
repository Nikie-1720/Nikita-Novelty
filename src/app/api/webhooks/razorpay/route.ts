import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { UnauthorizedError } from "@/lib/errors";
import { processRazorpayWebhook } from "@/modules/payments/payments.service";

export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get("x-razorpay-signature");
    if (!signature) {
      throw new UnauthorizedError("Missing X-Razorpay-Signature header");
    }

    const rawBody = await request.text();
    const eventIdHeader = request.headers.get("x-razorpay-event-id");

    const result = await processRazorpayWebhook({
      rawBody,
      signature,
      eventIdHeader,
    });

    return NextResponse.json({ received: true, ...result }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
