import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import {
  enforceRateLimit,
  extractClientIp,
} from "@/integrations/redis/rate-limit";
import {
  contactEnquirySchema,
  submitContactEnquiry,
} from "@/modules/content/content.service";

export async function POST(request: NextRequest) {
  try {
    await enforceRateLimit({
      key: `enquiries:${extractClientIp(request.headers)}`,
      limit: 5,
      windowSeconds: 60,
    });
    const body: unknown = await request.json();
    const parsed = contactEnquirySchema.parse(body);
    const created = await submitContactEnquiry(parsed);

    return ok(
      {
        id: created.id,
        message: "Thank you for your enquiry. Our team will respond shortly.",
      },
      undefined,
      201
    );
  } catch (error) {
    return handleApiError(error);
  }
}
