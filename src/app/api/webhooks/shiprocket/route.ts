import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { processShiprocketTrackingWebhook } from "@/modules/shipping/shipping.service";

export async function POST(request: NextRequest) {
  try {
    const tokenHeader = request.headers.get("x-api-key");
    const payload = (await request.json()) as {
      awb?: string;
      current_status?: string;
      location?: string;
      current_timestamp?: string;
    };

    const result = await processShiprocketTrackingWebhook({
      tokenHeader,
      payload,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
