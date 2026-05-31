export interface BusinessProfile {
  companyName: string;
  ownerName: string;
  email: string;
  phone: string;
  gstin: string;
  address: string;
  bankName: string;
  bankAccount: string;
  bankIfsc: string;
  currency: string;
  whatsappEnabled: boolean;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  gstin?: string;
  address?: string;
  notes?: string;
  createdAt: string;
}

export interface InvoiceItem {
  id: string;
  description: string;
  hsnCode?: string;
  quantity: number;
  rate: number;
  gstRate: number; // Percentage (e.g. 18 for 18% GST)
  amount: number; // (quantity * rate)
}

export type InvoiceStatus = 'Draft' | 'Sent' | 'Paid' | 'Pending' | 'Overdue';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  type: 'invoice' | 'quotation';
  customerId: string;
  customerName: string;
  date: string;
  dueDate: string;
  items: InvoiceItem[];
  notes?: string;
  terms?: string;
  gstType: 'CGST_SGST' | 'IGST';
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  subtotal: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  discountAmount: number;
  grandTotal: number;
  status: InvoiceStatus;
  paymentMethod?: string;
  paidDate?: string;
}

export interface FollowUpReminder {
  id: string;
  invoiceId: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  invoiceNumber: string;
  amount: number;
  dueDate: string;
  channel: 'whatsapp' | 'email';
  message: string;
  status: 'Pending' | 'Sending' | 'Sent' | 'Failed';
  sentAt?: string;
}

export type SubscriptionTier = 'Free' | 'Pro' | 'Enterprise';

export interface SubscriptionState {
  tier: SubscriptionTier;
  invoiceCount: number;
  limit: number; // e.g. 5 for Free
  billingCycleEnd: string;
}
