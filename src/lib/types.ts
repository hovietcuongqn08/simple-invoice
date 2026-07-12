// Confirmed against the live API's own validation error message:
// "The status (...) is invalid. The status should match the data list
// (Due,Overdue,Paid,Cancelled or Rejected)."
export type InvoiceStatus = "Due" | "Overdue" | "Paid" | "Cancelled" | "Rejected";

export interface InvoiceStatusFlag {
  key: string;
  value: boolean;
}

export interface InvoiceCustomer {
  firstName: string;
  lastName: string;
  contact: {
    email: string;
    mobileNumber: string;
  };
  addresses: Array<{
    premise: string;
    countryCode: string;
    postcode: string;
    county: string;
    city: string;
    addressType: "BILLING";
  }>;
}

export interface InvoiceBankAccount {
  bankId: string;
  sortCode: string;
  accountNumber: string;
  accountName: string;
}

export interface InvoiceLineItem {
  itemReference: string;
  description: string;
  quantity: number;
  rate: number;
  itemName: string;
  itemUOM: string;
}

export interface CreateInvoicePayload {
  bankAccount: InvoiceBankAccount;
  customer: InvoiceCustomer;
  invoiceReference: string;
  invoiceNumber: string;
  currency: string;
  invoiceDate: string;
  dueDate: string;
  description: string;
  items: InvoiceLineItem[];
}

export interface Invoice {
  invoiceId?: string;
  invoiceNumber: string;
  invoiceReference?: string;
  currency: string;
  invoiceDate: string;
  dueDate: string;
  description?: string;
  // The create/list APIs represent status as an array of flags (only one
  // `value: true` at a time), e.g. [{ key: "Due", value: true }].
  status?: string | InvoiceStatusFlag[];
  customer?: Partial<InvoiceCustomer>;
  items?: InvoiceLineItem[];
  createdDate?: string;
  totalAmount?: number;
  [key: string]: unknown;
}

export interface InvoiceListResult {
  invoices: Invoice[];
  totalRecords: number;
  pageNum: number;
  pageSize: number;
}

export interface InvoiceListFilters {
  keyword?: string;
  status?: string;
  sortBy?: string;
  ordering?: "ASCENDING" | "DESCENDING";
  fromDate?: string;
  toDate?: string;
  pageNum?: number;
  pageSize?: number;
}

export interface ApiErrorShape {
  status: number;
  message: string;
}
