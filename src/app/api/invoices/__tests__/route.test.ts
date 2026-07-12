import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api-error";
import { POST } from "../route";

const getSession = vi.fn();
const createInvoice = vi.fn();

vi.mock("@/lib/session", () => ({
  getSession: (...args: unknown[]) => getSession(...args),
}));

vi.mock("@/lib/invoice-service", () => ({
  createInvoice: (...args: unknown[]) => createInvoice(...args),
}));

const validPayload = {
  invoiceNumber: "INV1",
  invoiceReference: "#1",
  currency: "GBP",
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
  addressCountryCode: "VN",
  bankAccountName: "John Terry",
  bankSortCode: "09-01-01",
  bankAccountNumber: "12345678",
  itemName: "Honda Motor",
  itemDescription: "Honda RC150",
  itemUOM: "KG",
  itemQuantity: 1,
  itemRate: 1000,
};

function request(body: unknown) {
  return new Request("http://localhost/api/invoices", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  getSession.mockReset();
  createInvoice.mockReset();
});

describe("POST /api/invoices", () => {
  it("returns 401 when there is no session", async () => {
    getSession.mockResolvedValue(null);

    const response = await POST(request(validPayload));
    expect(response.status).toBe(401);
    expect(createInvoice).not.toHaveBeenCalled();
  });

  it("returns 400 with field errors for an invalid payload without calling upstream", async () => {
    getSession.mockResolvedValue({ accessToken: "t", orgToken: "o", userName: "u" });

    const response = await POST(request({ ...validPayload, customerEmail: "not-an-email" }));
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.fieldErrors.customerEmail).toBeTruthy();
    expect(createInvoice).not.toHaveBeenCalled();
  });

  it("creates the invoice and returns it on success", async () => {
    getSession.mockResolvedValue({ accessToken: "t", orgToken: "o", userName: "u" });
    createInvoice.mockResolvedValue({ invoiceNumber: "INV1" });

    const response = await POST(request(validPayload));
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(data.invoice.invoiceNumber).toBe("INV1");
    expect(createInvoice).toHaveBeenCalledTimes(1);
  });

  it("propagates the upstream error status", async () => {
    getSession.mockResolvedValue({ accessToken: "t", orgToken: "o", userName: "u" });
    createInvoice.mockRejectedValue(new ApiError(409, "Duplicate invoice number"));

    const response = await POST(request(validPayload));
    const data = await response.json();

    expect(response.status).toBe(409);
    expect(data.error).toBe("Duplicate invoice number");
  });
});
