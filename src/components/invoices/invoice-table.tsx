import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { getInvoiceStatusLabel } from "@/lib/invoice-status";
import type { Invoice } from "@/lib/types";

function formatAmount(invoice: Invoice) {
  const amount = invoice.totalAmount;
  if (typeof amount !== "number") return "-";
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: invoice.currency || "GBP",
    }).format(amount);
  } catch {
    return `${amount} ${invoice.currency ?? ""}`;
  }
}

function statusVariant(status?: string) {
  switch (status) {
    case "Paid":
      return "default" as const;
    case "Overdue":
    case "Rejected":
      return "destructive" as const;
    case "Cancelled":
      return "outline" as const;
    default:
      return "secondary" as const;
  }
}

export function InvoiceTable({ invoices }: { invoices: Invoice[] }) {
  if (invoices.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed py-16 text-center">
        <p className="font-medium">No invoices found</p>
        <p className="text-sm text-muted-foreground">
          Try adjusting your search or filters, or create a new invoice.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice #</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Invoice date</TableHead>
            <TableHead>Due date</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice, index) => {
            const statusLabel = getInvoiceStatusLabel(invoice.status);
            // invoiceNumber isn't guaranteed unique on this shared sandbox
            // (many candidates' test data coexist), so prefer the real
            // invoiceId and fall back to the array index as a last resort.
            const rowKey =
              (typeof invoice.invoiceId === "string" && invoice.invoiceId) ||
              `${invoice.invoiceNumber}-${index}`;
            return (
              <TableRow key={rowKey}>
                <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                <TableCell>
                  {[invoice.customer?.firstName, invoice.customer?.lastName]
                    .filter(Boolean)
                    .join(" ") || "-"}
                </TableCell>
                <TableCell>{invoice.invoiceDate}</TableCell>
                <TableCell>{invoice.dueDate}</TableCell>
                <TableCell>{formatAmount(invoice)}</TableCell>
                <TableCell>
                  {statusLabel ? (
                    <Badge variant={statusVariant(statusLabel)}>{statusLabel}</Badge>
                  ) : (
                    "-"
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
