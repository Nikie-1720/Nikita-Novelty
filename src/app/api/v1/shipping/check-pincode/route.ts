import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { checkPincodeServiceabilityAndRate } from "@/modules/shipping/shipping.service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const pincode = request.nextUrl.searchParams.get("pincode") ?? "";
    const subtotalPaiseParam = Number(
      request.nextUrl.searchParams.get("subtotalPaise") ?? "0"
    );
    const weightGramsParam = Number(
      request.nextUrl.searchParams.get("weightGrams") ?? "500"
    );

    const result = await checkPincodeServiceabilityAndRate({
      pincode,
      subtotalPaise: Number.isFinite(subtotalPaiseParam)
        ? subtotalPaiseParam
        : 0,
      weightGrams: Number.isFinite(weightGramsParam) ? weightGramsParam : 500,
    });

    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
