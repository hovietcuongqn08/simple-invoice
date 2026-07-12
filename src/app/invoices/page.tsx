import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { listInvoices } from "@/lib/invoice-service";
import { invoiceFiltersFromSearchParams } from "@/lib/invoice-filters-from-params";
import { decodeJwtPayload } from "@/lib/jwt";
import type { InvoiceListResult } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { InvoiceFilters } from "@/components/invoices/invoice-filters";
import { InvoiceTable } from "@/components/invoices/invoice-table";
import { InvoicePagination } from "@/components/invoices/invoice-pagination";

export const metadata = {
  title: "Invoices - SimpleInvoice",
};

export default async function InvoicesPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}>) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const resolvedSearchParams = await searchParams;
  const filters = invoiceFiltersFromSearchParams(resolvedSearchParams);

  let listError: string | null = null;
  let result: InvoiceListResult = {
    invoices: [],
    totalRecords: 0,
    pageNum: filters.pageNum ?? 1,
    pageSize: filters.pageSize ?? 10,
  };

  try {
    result = await listInvoices(session, filters);
  } catch (error) {
    listError = error instanceof Error ? error.message : "Failed to load invoices";
    console.error(
      "[invoices/page] listInvoices failed",
      JSON.stringify({
        message: listError,
        accessTokenClaims: decodeJwtPayload(session.accessToken),
        orgTokenClaims: decodeJwtPayload(session.orgToken),
      })
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Invoices</h1>
        <Button nativeButton={false} render={<Link href="/invoices/new" />}>
          New invoice
        </Button>
      </div>

      <InvoiceFilters />

      {listError ? (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {listError}
        </div>
      ) : (
        <>
          <InvoiceTable invoices={result.invoices} />
          <InvoicePagination
            pageNum={result.pageNum}
            pageSize={result.pageSize}
            totalRecords={result.totalRecords}
          />
        </>
      )}
    </div>
  );
}
