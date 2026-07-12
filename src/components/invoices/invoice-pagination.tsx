"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";

export function InvoicePagination({
  pageNum,
  pageSize,
  totalRecords,
}: {
  pageNum: number;
  pageSize: number;
  totalRecords: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const totalPages = Math.max(1, Math.ceil(totalRecords / pageSize));

  function goToPage(page: number) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("pageNum", String(page));
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex items-center justify-between gap-4 pt-2">
      <p className="text-sm text-muted-foreground">
        Page {pageNum} of {totalPages} &middot; {totalRecords} invoice
        {totalRecords === 1 ? "" : "s"}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={pageNum <= 1}
          onClick={() => goToPage(pageNum - 1)}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={pageNum >= totalPages}
          onClick={() => goToPage(pageNum + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
