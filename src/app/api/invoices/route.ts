import { NextResponse } from "next/server";
import { invoiceFormSchema, invoiceFormToPayload } from "@/lib/validations";
import { getSession } from "@/lib/session";
import { createInvoice } from "@/lib/invoice-service";
import { toApiError } from "@/lib/api-error";
import { decodeJwtPayload } from "@/lib/jwt";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const parsed = invoiceFormSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const payload = invoiceFormToPayload(parsed.data);
    const invoice = await createInvoice(session, payload);
    return NextResponse.json({ ok: true, invoice });
  } catch (error) {
    const apiError = toApiError(error, "Unable to create invoice right now");
    console.error(
      "[api/invoices] createInvoice failed",
      JSON.stringify({
        status: apiError.status,
        message: apiError.message,
        accessTokenClaims: decodeJwtPayload(session.accessToken),
        orgTokenClaims: decodeJwtPayload(session.orgToken),
      })
    );
    return NextResponse.json({ error: apiError.message }, { status: apiError.status });
  }
}
