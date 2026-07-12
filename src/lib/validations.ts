import { z } from "zod";
import type { CreateInvoicePayload } from "@/lib/types";

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, { error: "Username is required" })
    .regex(/^[\d+][\d\s-]*$/, { error: "Enter a valid mobile number/username" }),
  password: z.string().min(1, { error: "Password is required" }),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const CURRENCIES = ["GBP", "USD", "SGD", "VND", "EUR"] as const;

export const invoiceFormSchema = z
  .object({
    invoiceNumber: z.string().trim().min(1, { error: "Invoice number is required" }),
    invoiceReference: z
      .string()
      .trim()
      .min(1, { error: "Invoice reference is required" }),
    currency: z.enum(CURRENCIES, { error: "Select a currency" }),
    invoiceDate: z.string().min(1, { error: "Invoice date is required" }),
    dueDate: z.string().min(1, { error: "Due date is required" }),
    description: z.string().trim().min(1, { error: "Description is required" }),

    customerFirstName: z.string().trim().min(1, { error: "First name is required" }),
    customerLastName: z.string().trim().min(1, { error: "Last name is required" }),
    customerEmail: z.email({ error: "Enter a valid email" }),
    customerMobileNumber: z
      .string()
      .trim()
      .regex(/^\+?\d{6,15}$/, { error: "Enter a valid mobile number" }),

    addressPremise: z.string().trim().min(1, { error: "Address is required" }),
    addressCity: z.string().trim().min(1, { error: "City is required" }),
    addressCounty: z.string().trim().min(1, { error: "County/state is required" }),
    addressPostcode: z.string().trim().min(1, { error: "Postcode is required" }),
    addressCountryCode: z
      .string()
      .trim()
      .length(2, { error: "Use a 2-letter country code (e.g. VN)" })
      .toUpperCase(),

    bankAccountName: z
      .string()
      .trim()
      .min(1, { error: "Account holder name is required" }),
    bankSortCode: z.string().trim().min(1, { error: "Sort code is required" }),
    bankAccountNumber: z
      .string()
      .trim()
      .min(1, { error: "Account number is required" }),

    itemName: z.string().trim().min(1, { error: "Item name is required" }),
    itemDescription: z.string().trim().min(1, { error: "Item description is required" }),
    itemUOM: z.string().trim().min(1, { error: "Unit of measure is required" }),
    itemQuantity: z.coerce.number().positive({ error: "Quantity must be greater than 0" }),
    itemRate: z.coerce.number().nonnegative({ error: "Rate cannot be negative" }),
  })
  .refine((values) => values.dueDate >= values.invoiceDate, {
    error: "Due date cannot be before the invoice date",
    path: ["dueDate"],
  });

export type InvoiceFormValues = z.input<typeof invoiceFormSchema>;
export type InvoiceFormInput = z.infer<typeof invoiceFormSchema>;

export function invoiceFormToPayload(values: InvoiceFormInput): CreateInvoicePayload {
  return {
    bankAccount: {
      bankId: "",
      sortCode: values.bankSortCode,
      accountNumber: values.bankAccountNumber,
      accountName: values.bankAccountName,
    },
    customer: {
      firstName: values.customerFirstName,
      lastName: values.customerLastName,
      contact: {
        email: values.customerEmail,
        mobileNumber: values.customerMobileNumber,
      },
      addresses: [
        {
          premise: values.addressPremise,
          countryCode: values.addressCountryCode,
          postcode: values.addressPostcode,
          county: values.addressCounty,
          city: values.addressCity,
          addressType: "BILLING",
        },
      ],
    },
    invoiceReference: values.invoiceReference,
    invoiceNumber: values.invoiceNumber,
    currency: values.currency,
    invoiceDate: values.invoiceDate,
    dueDate: values.dueDate,
    description: values.description,
    items: [
      {
        itemReference: values.itemName.replace(/\s+/g, "-").toLowerCase(),
        description: values.itemDescription,
        quantity: values.itemQuantity,
        rate: values.itemRate,
        itemName: values.itemName,
        itemUOM: values.itemUOM,
      },
    ],
  };
}
