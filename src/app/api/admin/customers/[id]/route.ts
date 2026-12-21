import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/server/api-error";
import { guardPermission } from "@/server/guards";
import { getCustomerDetail } from "@/server/services/customer.service";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const { response } = await guardPermission("customers.view");
  if (response) return response;

  try {
    return NextResponse.json(await getCustomerDetail(params.id), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return apiErrorResponse(error, "Unable to load customer");
  }
}
