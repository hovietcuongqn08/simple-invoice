"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const STATUS_OPTIONS = [
  { value: "ALL", label: "All statuses" },
  { value: "Due", label: "Due" },
  { value: "Overdue", label: "Overdue" },
  { value: "Paid", label: "Paid" },
  { value: "Cancelled", label: "Cancelled" },
  { value: "Rejected", label: "Rejected" },
];

const SORT_OPTIONS = [
  { value: "CREATED_DATE:DESCENDING", label: "Newest first" },
  { value: "CREATED_DATE:ASCENDING", label: "Oldest first" },
  { value: "DUE_DATE:ASCENDING", label: "Due date (earliest)" },
  { value: "DUE_DATE:DESCENDING", label: "Due date (latest)" },
];

// Unlike Radix, base-ui's <Select.Value> displays the raw value string by
// default — it needs an explicit render function to show the matching label.
function labelFor(options: { value: string; label: string }[], value: string | null) {
  return options.find((option) => option.value === value)?.label ?? value;
}

export function InvoiceFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const [keyword, setKeyword] = useState(searchParams.get("keyword") ?? "");

  function updateParams(updates: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }
    params.set("pageNum", "1");
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  function handleSearchSubmit(event: React.FormEvent) {
    event.preventDefault();
    updateParams({ keyword: keyword.trim() || undefined });
  }

  const currentSort = `${searchParams.get("sortBy") || "CREATED_DATE"}:${
    searchParams.get("ordering") || "DESCENDING"
  }`;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <form onSubmit={handleSearchSubmit} className="flex w-full max-w-sm gap-2">
        <Input
          placeholder="Search invoice number..."
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          aria-label="Search invoices"
        />
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={searchParams.get("status") || "ALL"}
          onValueChange={(value) =>
            updateParams({ status: !value || value === "ALL" ? undefined : value })
          }
        >
          <SelectTrigger aria-label="Filter by status" className="w-40">
            <SelectValue placeholder="Status">
              {(value: string | null) => labelFor(STATUS_OPTIONS, value)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={currentSort}
          onValueChange={(value) => {
            const [sortBy, ordering] = (value ?? "").split(":");
            updateParams({ sortBy, ordering });
          }}
        >
          <SelectTrigger aria-label="Sort invoices" className="w-48">
            <SelectValue placeholder="Sort">
              {(value: string | null) => labelFor(SORT_OPTIONS, value)}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
