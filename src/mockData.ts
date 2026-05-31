import { BusinessProfile, Customer, Invoice, FollowUpReminder, SubscriptionState } from './types';

export const mockBusinessProfile: BusinessProfile = {
  companyName: "Acme Web Solutions Private Limited",
  ownerName: "Rajesh Kumar",
  email: "billing@acmesolutions.co.in",
  phone: "+91 98765 43210",
  gstin: "27AAPCA1234F1Z5", // Maharashtra GSTIN code
  address: "402, Trade Centre, Bandra Kurla Complex, Bandra (E), Mumbai, Maharashtra - 400051",
  bankName: "HDFC Bank Limited",
  bankAccount: "50200012345678",
  bankIfsc: "HDFC0000060",
  currency: "INR",
  whatsappEnabled: true
};

export const mockCustomers: Customer[] = [
  {
    id: "cust-1",
    name: "Synergy Digital Technologies",
    email: "accounts@synergydigital.com",
    phone: "+91 99887 76655",
    gstin: "27AAACS8912C1ZA", // Local Maharashtra GSTIN
    address: "SF-10, Block C, Phoenix Marketcity Mall, LBS Marg, Kurla West, Mumbai, MH - 400070",
    notes: "Premium corporate client. Usually pays within 15 days of invoice date.",
    createdAt: "2026-03-10T11:00:00Z"
  },
  {
    id: "cust-2",
    name: "Delta Retail Enterprises",
    email: "billing@deltaretail.in",
    phone: "+91 91234 56789",
    gstin: "29AABCD4567H1Z2", // Karnataka GSTIN (for IGST demonstration)
    address: "72, Brigade Road, Ashok Nagar, Bengaluru, Karnataka - 560025",
    notes: "Retail client. Requires HSN details to be printed precisely.",
    createdAt: "2026-04-12T14:30:00Z"
  },
  {
    id: "cust-3",
    name: "Vardhaman Traders",
    email: "vardhamantraders@outlook.com",
    phone: "+91 88776 65544",
    address: "G-14, APMC Market-II, Sector 19, Vashi, Navi Mumbai, MH - 400703",
    notes: "Unregistered dealer client. No GSTIN available. Pay on delivery.",
    createdAt: "2026-04-18T10:15:00Z"
  },
  {
    id: "cust-4",
    name: "Hindustan Logistics",
    email: "logistics@hindustan.co.in",
    phone: "+91 77665 54433",
    gstin: "27AAAFH9876J2ZK",
    address: "Plot 42, JNPT Port Area, Nhava Sheva, Navi Mumbai, MH - 410206",
    notes: "Logistics provider, recurring monthly maintenance client.",
    createdAt: "2026-05-01T09:00:00Z"
  }
];

export const mockInvoices: Invoice[] = [
  {
    id: "inv-1",
    invoiceNumber: "INV/2026-27/001",
    type: "invoice",
    customerId: "cust-1",
    customerName: "Synergy Digital Technologies",
    date: "2026-05-05",
    dueDate: "2026-05-20",
    items: [
      {
        id: "item-1",
        description: "Cloud ERP Software Customization (SaaS Implementation)",
        hsnCode: "998313",
        quantity: 1,
        rate: 85000,
        gstRate: 18,
        amount: 85000
      },
      {
        id: "item-2",
        description: "Post-Implementation Support & Maintenance Services",
        hsnCode: "998315",
        quantity: 2,
        rate: 15000,
        gstRate: 18,
        amount: 30000
      }
    ],
    notes: "Payment must be processed within the stipulated due date to avoid service interruption.",
    terms: "1. Goods & services once delivered cannot be returned. 2. Support covers 24/7 technical queries only.",
    gstType: "CGST_SGST",
    discountType: "percentage",
    discountValue: 5,
    subtotal: 115000,
    cgstAmount: 9832.5,
    sgstAmount: 9832.5,
    igstAmount: 0,
    discountAmount: 5750,
    grandTotal: 128915,
    status: "Paid",
    paymentMethod: "Bank Transfer",
    paidDate: "2026-05-18"
  },
  {
    id: "inv-2",
    invoiceNumber: "INV/2026-27/002",
    type: "invoice",
    customerId: "cust-2",
    customerName: "Delta Retail Enterprises",
    date: "2026-05-12",
    dueDate: "2026-06-12",
    items: [
      {
        id: "item-3",
        description: "E-Commerce Frontend Re-architecting Service",
        hsnCode: "998311",
        quantity: 1,
        rate: 125000,
        gstRate: 18,
        amount: 125000
      },
      {
        id: "item-4",
        description: "SEO Consulting & Implementation",
        hsnCode: "998314",
        quantity: 1,
        rate: 20000,
        gstRate: 18,
        amount: 20000
      }
    ],
    notes: "Consultancy services provided to client based in Karnataka. Subject to IGST 18%.",
    terms: "1. 100% of GST liability declared instantly. 2. Any disputes subject to Mumbai Jurisdiction.",
    gstType: "IGST",
    discountType: "fixed",
    discountValue: 15000,
    subtotal: 145000,
    cgstAmount: 0,
    sgstAmount: 0,
    igstAmount: 23400,
    discountAmount: 15000,
    grandTotal: 153400,
    status: "Pending"
  },
  {
    id: "inv-3",
    invoiceNumber: "QTN/2026-27/001",
    type: "quotation",
    customerId: "cust-3",
    customerName: "Vardhaman Traders",
    date: "2026-05-20",
    dueDate: "2026-06-04",
    items: [
      {
        id: "item-5",
        description: "GST Filing & IT Compliance Setup Assistance",
        hsnCode: "998222",
        quantity: 1,
        rate: 18000,
        gstRate: 18,
        amount: 18000
      }
    ],
    notes: "Standard quotation for initial statutory onboarding. Valid for 30 days.",
    terms: "1. Prices are negotiable before final contract. 2. Timeline is 5-7 working days.",
    gstType: "CGST_SGST",
    discountType: "percentage",
    discountValue: 0,
    subtotal: 18000,
    cgstAmount: 1620,
    sgstAmount: 1620,
    igstAmount: 0,
    discountAmount: 0,
    grandTotal: 21240,
    status: "Draft"
  },
  {
    id: "inv-4",
    invoiceNumber: "INV/2026-27/003",
    type: "invoice",
    customerId: "cust-4",
    customerName: "Hindustan Logistics",
    date: "2026-05-10",
    dueDate: "2026-05-25",
    items: [
      {
        id: "item-6",
        description: "Monthly Tech Infrastructure SLA Maintenance Fee",
        hsnCode: "998319",
        quantity: 5,
        rate: 8000,
        gstRate: 12,
        amount: 40000
      }
    ],
    notes: "Monthly invoicing billing round.",
    gstType: "CGST_SGST",
    discountType: "percentage",
    discountValue: 0,
    subtotal: 40000,
    cgstAmount: 2400,
    sgstAmount: 2400,
    igstAmount: 0,
    discountAmount: 0,
    grandTotal: 44800,
    status: "Overdue"
  },
  {
    id: "inv-5",
    invoiceNumber: "QTN/2026-27/002",
    type: "quotation",
    customerId: "cust-1",
    customerName: "Synergy Digital Technologies",
    date: "2026-05-24",
    dueDate: "2026-06-08",
    items: [
      {
        id: "item-7",
        description: "React Native Mobile App Prototype Development",
        hsnCode: "998311",
        quantity: 1,
        rate: 350000,
        gstRate: 18,
        amount: 350000
      }
    ],
    notes: "Scope includes iOS and Android MVP codebases.",
    gstType: "CGST_SGST",
    discountType: "percentage",
    discountValue: 10,
    subtotal: 350000,
    cgstAmount: 28350,
    sgstAmount: 28350,
    igstAmount: 0,
    discountAmount: 35000,
    grandTotal: 371700,
    status: "Sent"
  }
];

export const mockReminders: FollowUpReminder[] = [
  {
    id: "rem-1",
    invoiceId: "inv-4",
    customerId: "cust-4",
    customerName: "Hindustan Logistics",
    customerPhone: "+91 77665 54433",
    customerEmail: "logistics@hindustan.co.in",
    invoiceNumber: "INV/2026-27/003",
    amount: 44800,
    dueDate: "2026-05-25",
    channel: "whatsapp",
    message: "Dear Hindustan Logistics,\n\nThis is a friendly reminder that invoice INV/2026-27/003 of amount ₹44,800 was due on May 25, 2026 and is currently Overdue. Please settle the dues at your earliest.\n\nBank Details: HDFC Bank Ltd - A/C 50200012345678 - IFSC HDFC0000060\n\nRegards,\nAcme Web Solutions P Ltd",
    status: "Sent",
    sentAt: "2026-05-28T10:00:00Z"
  },
  {
    id: "rem-2",
    invoiceId: "inv-2",
    customerId: "cust-2",
    customerName: "Delta Retail Enterprises",
    customerPhone: "+91 91234 56789",
    customerEmail: "billing@deltaretail.in",
    invoiceNumber: "INV/2026-27/002",
    amount: 153400,
    dueDate: "2026-06-12",
    channel: "email",
    message: "Subject: Payment Reminder: Invoice INV/2026-27/002 (Delta Retail Enterprises)\n\nDear Accounts Team,\n\nWe hope you are well. Just a gentle heads up that invoice INV/2026-27/002 (Amount: ₹1,53,400) is pending for payment and is due on June 12, 2026.\n\nPlease find the invoice attached, and contact us if you have any questions.\n\nWarm regards,\nAcme Web Solutions Pvt Ltd",
    status: "Pending"
  }
];

export const mockSubscription: SubscriptionState = {
  tier: "Free",
  invoiceCount: 3, // Out of current month
  limit: 5,
  billingCycleEnd: "2026-06-30"
};
