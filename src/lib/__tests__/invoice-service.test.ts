import { describe, expect, it } from "vitest";
import {
  buildInvoiceQueryString,
  parseCreateInvoiceResponse,
  parseInvoiceListResponse,
} from "@/lib/invoice-service";
import type { CreateInvoicePayload } from "@/lib/types";

describe("buildInvoiceQueryString", () => {
  it("applies sensible defaults when no filters are given", () => {
    const query = new URLSearchParams(buildInvoiceQueryString({}));
    expect(query.get("sortBy")).toBe("CREATED_DATE");
    expect(query.get("ordering")).toBe("DESCENDING");
    expect(query.get("pageNum")).toBe("1");
    expect(query.get("pageSize")).toBe("10");
    expect(query.has("keyword")).toBe(false);
  });

  it("includes optional filters only when present", () => {
    const query = new URLSearchParams(
      buildInvoiceQueryString({
        keyword: "IV1649318870503",
        status: "PAID",
        fromDate: "2024-01-01",
        toDate: "2024-02-01",
        pageNum: 2,
        pageSize: 25,
        sortBy: "DUE_DATE",
        ordering: "ASCENDING",
      })
    );

    expect(query.get("keyword")).toBe("IV1649318870503");
    expect(query.get("status")).toBe("PAID");
    expect(query.get("fromDate")).toBe("2024-01-01");
    expect(query.get("toDate")).toBe("2024-02-01");
    expect(query.get("pageNum")).toBe("2");
    expect(query.get("pageSize")).toBe("25");
    expect(query.get("sortBy")).toBe("DUE_DATE");
    expect(query.get("ordering")).toBe("ASCENDING");
  });
});

describe("parseInvoiceListResponse", () => {
  const filters = { pageNum: 1, pageSize: 10 };

  it("reads invoices and paging from the live API's actual shape", () => {
    // Confirmed by calling the sandbox directly: { data: Invoice[], paging: {...} }.
    const result = parseInvoiceListResponse(
      {
        data: [{ invoiceNumber: "INV1" }, { invoiceNumber: "INV2" }],
        paging: { pageNumber: 2, pageSize: 10, totalRecords: 400 },
      },
      filters
    );
    expect(result.invoices).toHaveLength(2);
    expect(result.totalRecords).toBe(400);
    expect(result.pageNum).toBe(2);
    expect(result.pageSize).toBe(10);
  });

  it("reads invoices and totals from a top-level { invoices } shape", () => {
    const result = parseInvoiceListResponse(
      { invoices: [{ invoiceNumber: "INV1" }], totalRecords: 1 },
      filters
    );
    expect(result.invoices).toHaveLength(1);
    expect(result.totalRecords).toBe(1);
  });

  it("reads invoices and totals from a { data: { invoices } } wrapped shape", () => {
    const result = parseInvoiceListResponse(
      { data: { invoices: [{ invoiceNumber: "INV1" }, { invoiceNumber: "INV2" }], totalCount: 2 } },
      filters
    );
    expect(result.invoices).toHaveLength(2);
    expect(result.totalRecords).toBe(2);
  });

  it("falls back to invoices.length when no total is provided", () => {
    const result = parseInvoiceListResponse(
      { invoices: [{ invoiceNumber: "INV1" }] },
      filters
    );
    expect(result.totalRecords).toBe(1);
  });

  it("defaults to an empty list for an unrecognised shape", () => {
    const result = parseInvoiceListResponse({ unexpected: true }, filters);
    expect(result.invoices).toEqual([]);
    expect(result.totalRecords).toBe(0);
  });
});

describe("parseCreateInvoiceResponse", () => {
  const fallback = { invoiceNumber: "FALLBACK" } as unknown as CreateInvoicePayload;

  it("reads the created invoice from a bare array response", () => {
    // The live sandbox actually responds with a bare array like this one.
    const result = parseCreateInvoiceResponse(
      [{ invoiceNumber: "INV1", invoiceId: "abc-123" }],
      fallback
    );
    expect(result).toMatchObject({ invoiceNumber: "INV1", invoiceId: "abc-123" });
  });

  it("reads the created invoice from an { invoices: [...] } shape", () => {
    const result = parseCreateInvoiceResponse(
      { invoices: [{ invoiceNumber: "INV2" }] },
      fallback
    );
    expect(result).toMatchObject({ invoiceNumber: "INV2" });
  });

  it("reads the created invoice from a data-wrapped shape", () => {
    const result = parseCreateInvoiceResponse(
      { data: { invoices: [{ invoiceNumber: "INV3" }] } },
      fallback
    );
    expect(result).toMatchObject({ invoiceNumber: "INV3" });
  });

  it("falls back to the submitted payload for an unrecognised shape", () => {
    const result = parseCreateInvoiceResponse(null, fallback);
    expect(result).toBe(fallback);
  });
});
