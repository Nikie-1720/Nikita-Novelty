import { handleApiError, ok } from "@/lib/api-response";
import { listAllActiveCategories } from "@/modules/catalogue/catalogue.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const categories = await listAllActiveCategories();
    return ok(categories);
  } catch (error) {
    return handleApiError(error);
  }
}
