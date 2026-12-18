import { handleApiError, ok } from "@/lib/api-response";
import { NotFoundError } from "@/lib/errors";
import { getProductBySlug } from "@/modules/catalogue/catalogue.service";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await getProductBySlug(slug);

    if (!product) {
      throw new NotFoundError("Product not found");
    }

    return ok(product);
  } catch (error) {
    return handleApiError(error);
  }
}
