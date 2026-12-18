import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { productListQuerySchema } from "@/modules/catalogue/catalogue.schemas";
import { listProducts } from "@/modules/catalogue/catalogue.service";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const rawParams = Object.fromEntries(request.nextUrl.searchParams.entries());
    const parsed = productListQuerySchema.parse(rawParams);
    const result = await listProducts(parsed);

    return ok(result.items, result.meta);
  } catch (error) {
    return handleApiError(error);
  }
}
