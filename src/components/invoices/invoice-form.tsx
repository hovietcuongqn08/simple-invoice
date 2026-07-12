"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  CURRENCIES,
  invoiceFormSchema,
  type InvoiceFormInput,
  type InvoiceFormValues,
} from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function defaultInvoiceNumber() {
  return `INV${Date.now()}`;
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

export function InvoiceForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const [defaultValues] = useState<InvoiceFormValues>(() => ({
    invoiceNumber: defaultInvoiceNumber(),
    invoiceReference: `#${Date.now()}`,
    currency: "GBP",
    invoiceDate: todayIso(),
    dueDate: todayIso(),
    description: "",
    customerFirstName: "",
    customerLastName: "",
    customerEmail: "",
    customerMobileNumber: "",
    addressPremise: "",
    addressCity: "",
    addressCounty: "",
    addressPostcode: "",
    addressCountryCode: "VN",
    bankAccountName: "",
    bankSortCode: "",
    bankAccountNumber: "",
    itemName: "",
    itemDescription: "",
    itemUOM: "UNIT",
    itemQuantity: 1,
    itemRate: 0,
  }));

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<InvoiceFormValues, unknown, InvoiceFormInput>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues,
  });

  async function onSubmit(values: InvoiceFormInput) {
    setServerError(null);
    const response = await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    const data = await response.json();

    if (!response.ok) {
      setServerError(data.error ?? "Unable to create invoice");
      return;
    }

    toast.success(`Invoice ${values.invoiceNumber} created successfully`);
    router.push("/invoices");
    router.refresh();
  }

  return (
    <form className="flex flex-col gap-6" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Card>
        <CardHeader>
          <CardTitle>Invoice details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Invoice number" htmlFor="invoiceNumber" error={errors.invoiceNumber?.message}>
            <Input id="invoiceNumber" {...register("invoiceNumber")} />
          </Field>
          <Field label="Invoice reference" htmlFor="invoiceReference" error={errors.invoiceReference?.message}>
            <Input id="invoiceReference" {...register("invoiceReference")} />
          </Field>
          <Field label="Currency" htmlFor="currency" error={errors.currency?.message}>
            <Controller
              name="currency"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="currency" className="w-full">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((currency) => (
                      <SelectItem key={currency} value={currency}>
                        {currency}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Field>
          <div />
          <Field label="Invoice date" htmlFor="invoiceDate" error={errors.invoiceDate?.message}>
            <Input id="invoiceDate" type="date" {...register("invoiceDate")} />
          </Field>
          <Field label="Due date" htmlFor="dueDate" error={errors.dueDate?.message}>
            <Input id="dueDate" type="date" {...register("dueDate")} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Description" htmlFor="description" error={errors.description?.message}>
              <Input id="description" {...register("description")} />
            </Field>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Customer</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="First name" htmlFor="customerFirstName" error={errors.customerFirstName?.message}>
            <Input id="customerFirstName" {...register("customerFirstName")} />
          </Field>
          <Field label="Last name" htmlFor="customerLastName" error={errors.customerLastName?.message}>
            <Input id="customerLastName" {...register("customerLastName")} />
          </Field>
          <Field label="Email" htmlFor="customerEmail" error={errors.customerEmail?.message}>
            <Input id="customerEmail" type="email" {...register("customerEmail")} />
          </Field>
          <Field label="Mobile number" htmlFor="customerMobileNumber" error={errors.customerMobileNumber?.message}>
            <Input id="customerMobileNumber" placeholder="+6597594971" {...register("customerMobileNumber")} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Billing address</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Address" htmlFor="addressPremise" error={errors.addressPremise?.message}>
              <Input id="addressPremise" {...register("addressPremise")} />
            </Field>
          </div>
          <Field label="City" htmlFor="addressCity" error={errors.addressCity?.message}>
            <Input id="addressCity" {...register("addressCity")} />
          </Field>
          <Field label="County/State" htmlFor="addressCounty" error={errors.addressCounty?.message}>
            <Input id="addressCounty" {...register("addressCounty")} />
          </Field>
          <Field label="Postcode" htmlFor="addressPostcode" error={errors.addressPostcode?.message}>
            <Input id="addressPostcode" {...register("addressPostcode")} />
          </Field>
          <Field label="Country code" htmlFor="addressCountryCode" error={errors.addressCountryCode?.message}>
            <Input id="addressCountryCode" maxLength={2} placeholder="VN" {...register("addressCountryCode")} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Bank account</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Account holder name" htmlFor="bankAccountName" error={errors.bankAccountName?.message}>
            <Input id="bankAccountName" {...register("bankAccountName")} />
          </Field>
          <Field label="Sort code" htmlFor="bankSortCode" error={errors.bankSortCode?.message}>
            <Input id="bankSortCode" placeholder="09-01-01" {...register("bankSortCode")} />
          </Field>
          <Field label="Account number" htmlFor="bankAccountNumber" error={errors.bankAccountNumber?.message}>
            <Input id="bankAccountNumber" {...register("bankAccountNumber")} />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Line item</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Field label="Item name" htmlFor="itemName" error={errors.itemName?.message}>
            <Input id="itemName" {...register("itemName")} />
          </Field>
          <Field label="Unit of measure" htmlFor="itemUOM" error={errors.itemUOM?.message}>
            <Input id="itemUOM" {...register("itemUOM")} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Item description" htmlFor="itemDescription" error={errors.itemDescription?.message}>
              <Input id="itemDescription" {...register("itemDescription")} />
            </Field>
          </div>
          <Field label="Quantity" htmlFor="itemQuantity" error={errors.itemQuantity?.message}>
            <Input id="itemQuantity" type="number" step="1" min="1" {...register("itemQuantity")} />
          </Field>
          <Field label="Rate" htmlFor="itemRate" error={errors.itemRate?.message}>
            <Input id="itemRate" type="number" step="0.01" min="0" {...register("itemRate")} />
          </Field>
        </CardContent>
      </Card>

      {serverError && (
        <p role="alert" className="text-sm text-destructive">
          {serverError}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/invoices")}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating..." : "Create invoice"}
        </Button>
      </div>
    </form>
  );
}
