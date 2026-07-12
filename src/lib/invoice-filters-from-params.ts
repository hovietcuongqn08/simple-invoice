import type { InvoiceListFilters } from "@/lib/types";

export type RawSearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export function invoiceFiltersFromSearchParams(
  searchParams: RawSearchParams
): InvoiceListFilters {
  const pageNum = Number(first(searchParams.pageNum)) || 1;
  const pageSize = Number(first(searchParams.pageSize)) || 10;
  const ordering = first(searchParams.ordering) === "ASCENDING" ? "ASCENDING" : "DESCENDING";

  return {
    keyword: first(searchParams.keyword) || undefined,
    status: first(searchParams.status) || undefined,
    sortBy: first(searchParams.sortBy) || "CREATED_DATE",
    ordering,
    fromDate: first(searchParams.fromDate) || undefined,
    toDate: first(searchParams.toDate) || undefined,
    pageNum,
    pageSize,
  };
}
