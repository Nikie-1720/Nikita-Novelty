import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-response";
import { NotFoundError } from "@/lib/errors";
import { getOrCreateOrderBillPdf } from "@/modules/orders/bill.service";
import { getAuthorizedOrderReceipt } from "@/modules/orders/orders.service";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await context.params;
    const authorizedOrder = await getAuthorizedOrderReceipt(orderNumber, {
      allowAdmin: true,
    });
    if (!authorizedOrder) {
      throw new NotFoundError("Order PDF bill not found or unauthorized");
    }

    const { pdfBuffer, invoiceNumber } = await getOrCreateOrderBillPdf(
      authorizedOrder.orderNumber
    );
    const download = request.nextUrl.searchParams.get("download") === "1";
    const disposition = download ? "attachment" : "inline";

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${disposition}; filename="${invoiceNumber}.pdf"`,
        "Content-Length": String(pdfBuffer.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
