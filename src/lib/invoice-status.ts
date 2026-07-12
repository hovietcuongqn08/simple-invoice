import type { Invoice, InvoiceStatus } from "@/lib/types";

export const INVOICE_STATUSES: InvoiceStatus[] = [
  "Due",
  "Overdue",
  "Paid",
  "Cancelled",
  "Rejected",
];

export function getInvoiceStatusLabel(status: Invoice["status"]): string | undefined {
  if (!status) return undefined;
  if (typeof status === "string") return status;
  return status.find((flag) => flag.value)?.key ?? status[0]?.key;
}
