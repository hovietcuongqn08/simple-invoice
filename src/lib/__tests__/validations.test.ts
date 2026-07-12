import { describe, expect, it } from "vitest";
import { invoiceFormSchema, invoiceFormToPayload, loginSchema } from "@/lib/validations";

const validInvoiceInput = {
  invoiceNumber: "INV1",
  invoiceReference: "#1",
  currency: "GBP" as const,
  invoiceDate: "2024-01-01",
  dueDate: "2024-01-10",
  description: "Test invoice",
  customerFirstName: "Nguyen",
  customerLastName: "Dung",
  customerEmail: "nguyen@example.com",
  customerMobileNumber: "+6597594971",
  addressPremise: "CT11",
  addressCity: "hanoi",
  addressCounty: "hoangmai",
  addressPostcode: "1000",
  addressCountryCode: "vn",
  bankAccountName: "John Terry",
  bankSortCode: "09-01-01",
  bankAccountNumber: "12345678",
  itemName: "Honda Motor",
  itemDescription: "Honda RC150",
  itemUOM: "KG",
  itemQuantity: 1,
  itemRate: 1000,
};

describe("loginSchema", () => {
  it("accepts a valid username/password", () => {
    const result = loginSchema.safeParse({ username: "94756921275", password: "secret" });
    expect(result.success).toBe(true);
  });

  it("rejects an empty username", () => {
    const result = loginSchema.safeParse({ username: "", password: "secret" });
    expect(result.success).toBe(false);
  });

  it("rejects an empty password", () => {
    const result = loginSchema.safeParse({ username: "94756921275", password: "" });
    expect(result.success).toBe(false);
  });
});

describe("invoiceFormSchema", () => {
  it("accepts a fully valid invoice", () => {
    const result = invoiceFormSchema.safeParse(validInvoiceInput);
    expect(result.success).toBe(true);
  });

  it("uppercases the country code", () => {
    const result = invoiceFormSchema.safeParse(validInvoiceInput);
    expect(result.success && result.data.addressCountryCode).toBe("VN");
  });

  it("rejects a due date before the invoice date", () => {
    const result = invoiceFormSchema.safeParse({
      ...validInvoiceInput,
      invoiceDate: "2024-02-01",
      dueDate: "2024-01-01",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a non-positive quantity", () => {
    const result = invoiceFormSchema.safeParse({
      ...validInvoiceInput,
      itemQuantity: 0,
    });
    expect(result.success).toBe(false);
  });

  it("rejects a negative rate", () => {
    const result = invoiceFormSchema.safeParse({
      ...validInvoiceInput,
      itemRate: -10,
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = invoiceFormSchema.safeParse({
      ...validInvoiceInput,
      customerEmail: "not-an-email",
    });
    expect(result.success).toBe(false);
  });
});

describe("invoiceFormToPayload", () => {
  it("maps flat form values to the nested API payload with a single line item", () => {
    const parsed = invoiceFormSchema.parse(validInvoiceInput);
    const payload = invoiceFormToPayload(parsed);

    expect(payload.items).toHaveLength(1);
    expect(payload.items[0]).toMatchObject({
      itemName: "Honda Motor",
      description: "Honda RC150",
      quantity: 1,
      rate: 1000,
    });
    expect(payload.customer.addresses).toHaveLength(1);
    expect(payload.customer.addresses[0].addressType).toBe("BILLING");
    expect(payload.customer.contact.email).toBe("nguyen@example.com");
    expect(payload.bankAccount.accountNumber).toBe("12345678");
  });
});
