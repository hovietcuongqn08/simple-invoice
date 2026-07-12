import { describe, expect, it } from "vitest";
import { getInvoiceStatusLabel } from "@/lib/invoice-status";

describe("getInvoiceStatusLabel", () => {
  it("returns undefined when there is no status", () => {
    expect(getInvoiceStatusLabel(undefined)).toBeUndefined();
  });

  it("returns the string as-is when status is a plain string", () => {
    expect(getInvoiceStatusLabel("Paid")).toBe("Paid");
  });

  it("picks the flag with value: true from a status-flag array", () => {
    // This is the actual shape returned by the create/list invoice APIs.
    expect(
      getInvoiceStatusLabel([
        { key: "Due", value: true },
        { key: "Overdue", value: false },
      ])
    ).toBe("Due");
  });

  it("falls back to the first flag when none is marked true", () => {
    expect(getInvoiceStatusLabel([{ key: "Cancelled", value: false }])).toBe("Cancelled");
  });
});
