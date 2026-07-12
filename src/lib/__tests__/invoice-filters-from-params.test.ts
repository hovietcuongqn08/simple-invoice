import { describe, expect, it } from "vitest";
import { invoiceFiltersFromSearchParams } from "@/lib/invoice-filters-from-params";

describe("invoiceFiltersFromSearchParams", () => {
  it("applies defaults for an empty search", () => {
    const filters = invoiceFiltersFromSearchParams({});
    expect(filters).toMatchObject({
      sortBy: "CREATED_DATE",
      ordering: "DESCENDING",
      pageNum: 1,
      pageSize: 10,
    });
  });

  it("parses provided values, taking the first of an array", () => {
    const filters = invoiceFiltersFromSearchParams({
      keyword: ["IV1", "IV2"],
      status: "PAID",
      ordering: "ASCENDING",
      pageNum: "3",
      pageSize: "25",
    });

    expect(filters.keyword).toBe("IV1");
    expect(filters.status).toBe("PAID");
    expect(filters.ordering).toBe("ASCENDING");
    expect(filters.pageNum).toBe(3);
    expect(filters.pageSize).toBe(25);
  });

  it("falls back to DESCENDING for an unrecognised ordering value", () => {
    const filters = invoiceFiltersFromSearchParams({ ordering: "sideways" });
    expect(filters.ordering).toBe("DESCENDING");
  });
});
