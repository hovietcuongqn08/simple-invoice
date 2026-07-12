import { InvoiceForm } from "@/components/invoices/invoice-form";

export const metadata = {
  title: "New invoice - SimpleInvoice",
};

export default function NewInvoicePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">New invoice</h1>
        <p className="text-sm text-muted-foreground">
          Each invoice can contain a single line item.
        </p>
      </div>
      <div className="max-w-3xl">
        <InvoiceForm />
      </div>
    </div>
  );
}
