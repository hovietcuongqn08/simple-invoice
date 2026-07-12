import "server-only";
import { env } from "@/lib/env";
import { ApiError } from "@/lib/api-error";
import type { Session } from "@/lib/session";
import type {
  CreateInvoicePayload,
  Invoice,
  InvoiceListFilters,
  InvoiceListResult,
} from "@/lib/types";

export function buildInvoiceQueryString(filters: InvoiceListFilters): string {
  const params = new URLSearchParams();
  params.set("sortBy", filters.sortBy || "CREATED_DATE");
  params.set("ordering", filters.ordering || "DESCENDING");
  params.set("pageNum", String(filters.pageNum || 1));
  params.set("pageSize", String(filters.pageSize || 10));

  if (filters.keyword) params.set("keyword", filters.keyword);
  if (filters.status) params.set("status", filters.status);
  if (filters.fromDate) params.set("fromDate", filters.fromDate);
  if (filters.toDate) params.set("toDate", filters.toDate);

  return params.toString();
}

export function parseInvoiceListResponse(
  json: unknown,
  filters: InvoiceListFilters
): InvoiceListResult {
  const body = (json ?? {}) as Record<string, unknown>;

  // Confirmed live shape: { data: Invoice[], paging: { pageNumber, pageSize, totalRecords } }.
  // The other branches are defensive fallbacks in case the shape varies by environment.
  let invoices: Invoice[] = [];
  if (Array.isArray(body.data)) {
    invoices = body.data as Invoice[];
  } else if (body.data && typeof body.data === "object") {
    const data = body.data as Record<string, unknown>;
    if (Array.isArray(data.invoices)) {
      invoices = data.invoices as Invoice[];
    } else if (Array.isArray(data.records)) {
      invoices = data.records as Invoice[];
    }
  } else if (Array.isArray(body.invoices)) {
    invoices = body.invoices as Invoice[];
  } else if (Array.isArray(body)) {
    invoices = body as unknown as Invoice[];
  }

  const paging = (body.paging ?? {}) as Record<string, unknown>;

  const totalRecords =
    (typeof paging.totalRecords === "number" && paging.totalRecords) ||
    (typeof body.totalRecords === "number" && body.totalRecords) ||
    (typeof body.totalCount === "number" && body.totalCount) ||
    invoices.length;

  const pageNum =
    (typeof paging.pageNumber === "number" && paging.pageNumber) ||
    (typeof body.pageNum === "number" && body.pageNum) ||
    filters.pageNum ||
    1;

  const pageSize =
    (typeof paging.pageSize === "number" && paging.pageSize) ||
    (typeof body.pageSize === "number" && body.pageSize) ||
    filters.pageSize ||
    10;

  return { invoices, totalRecords, pageNum, pageSize };
}

export function parseCreateInvoiceResponse(
  json: unknown,
  fallback: CreateInvoicePayload
): Invoice {
  const body = json ?? {};
  let data: unknown = body;
  if (!Array.isArray(body) && typeof body === "object") {
    data = (body as Record<string, unknown>).data ?? body;
  }

  let invoicesArray: unknown[] | null = null;
  if (Array.isArray(data)) {
    invoicesArray = data;
  } else if (
    typeof data === "object" &&
    data !== null &&
    Array.isArray((data as Record<string, unknown>).invoices)
  ) {
    invoicesArray = (data as Record<string, unknown>).invoices as unknown[];
  }

  const created = invoicesArray ? invoicesArray[0] : data;
  const isEmpty =
    created == null ||
    (typeof created === "object" && Object.keys(created).length === 0);
  return (isEmpty ? fallback : created) as Invoice;
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (Array.isArray(body?.errors) && body.errors[0]?.message) {
      return body.errors[0].message as string;
    }
    if (typeof body?.message === "string") {
      return body.message;
    }
  } catch {
    // not JSON, fall through
  }
  return response.statusText || "Request failed";
}

export async function listInvoices(
  session: Session,
  filters: InvoiceListFilters
): Promise<InvoiceListResult> {
  const queryString = buildInvoiceQueryString(filters);
  const response = await fetch(
    `${env.apiBaseUrl}/invoice-service/1.0.0/invoices?${queryString}`,
    {
      headers: {
        Authorization: `Bearer ${session.accessToken}`,
        "org-token": session.orgToken,
      },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(response.status, message || "Failed to load invoices");
  }

  const json = await response.json();
  return parseInvoiceListResponse(json, filters);
}

export async function createInvoice(
  session: Session,
  payload: CreateInvoicePayload
): Promise<Invoice> {
  const response = await fetch(`${env.apiBaseUrl}/invoice-service/1.0.0/invoices`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      "org-token": session.orgToken,
      "Operation-Mode": "SYNC",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ invoices: [payload] }),
    cache: "no-store",
  });

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(response.status, message || "Failed to create invoice");
  }

  const json = await response.json();
  return parseCreateInvoiceResponse(json, payload);
}
