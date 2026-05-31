import React, { createContext, useContext, useState, useEffect } from 'react';
import { BusinessProfile, Customer, Invoice, FollowUpReminder, SubscriptionState, InvoiceStatus } from '../types';
import { mockBusinessProfile, mockCustomers, mockInvoices, mockReminders, mockSubscription } from '../mockData';

interface SaaSContextType {
  isLoggedIn: boolean;
  login: (email: string, businessName?: string) => void;
  logout: () => void;
  businessProfile: BusinessProfile;
  updateBusinessProfile: (profile: BusinessProfile) => void;
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt'>) => void;
  updateCustomer: (id: string, updated: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  invoices: Invoice[];
  addInvoice: (invoice: Omit<Invoice, 'id' | 'subtotal' | 'cgstAmount' | 'sgstAmount' | 'igstAmount' | 'discountAmount' | 'grandTotal'>) => Invoice;
  updateInvoice: (id: string, updated: Partial<Invoice>) => void;
  deleteInvoice: (id: string) => void;
  convertQuotationToInvoice: (quotationId: string) => void;
  recordPayment: (invoiceId: string, method: string, notes?: string) => void;
  reminders: FollowUpReminder[];
  addReminder: (reminder: Omit<FollowUpReminder, 'id' | 'status'>) => void;
  sendReminderSimulated: (reminderId: string) => Promise<void>;
  subscription: SubscriptionState;
  upgradeSubscription: (tier: 'Free' | 'Pro' | 'Enterprise') => void;
  resetToMock: () => void;
}

const SaaSContext = createContext<SaaSContextType | undefined>(undefined);

export const SaaSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('saas_logged_in') === 'true';
  });

  const [businessProfile, setBusinessProfile] = useState<BusinessProfile>(() => {
    const saved = localStorage.getItem('saas_business_profile');
    return saved ? JSON.parse(saved) : mockBusinessProfile;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem('saas_customers');
    return saved ? JSON.parse(saved) : mockCustomers;
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem('saas_invoices');
    return saved ? JSON.parse(saved) : mockInvoices;
  });

  const [reminders, setReminders] = useState<FollowUpReminder[]>(() => {
    const saved = localStorage.getItem('saas_reminders');
    return saved ? JSON.parse(saved) : mockReminders;
  });

  const [subscription, setSubscription] = useState<SubscriptionState>(() => {
    const saved = localStorage.getItem('saas_subscription');
    return saved ? JSON.parse(saved) : mockSubscription;
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('saas_logged_in', String(isLoggedIn));
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem('saas_business_profile', JSON.stringify(businessProfile));
  }, [businessProfile]);

  useEffect(() => {
    localStorage.setItem('saas_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('saas_invoices', JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem('saas_reminders', JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem('saas_subscription', JSON.stringify(subscription));
  }, [subscription]);

  // Actions
  const login = (email: string, businessName?: string) => {
    if (businessName) {
      setBusinessProfile(prev => ({
        ...prev,
        ownerName: email.split('@')[0],
        email: email,
        companyName: businessName
      }));
    }
    setIsLoggedIn(true);
  };

  const logout = () => {
    setIsLoggedIn(false);
  };

  const updateBusinessProfile = (profile: BusinessProfile) => {
    setBusinessProfile(profile);
  };

  const addCustomer = (custData: Omit<Customer, 'id' | 'createdAt'>) => {
    const newCust: Customer = {
      ...custData,
      id: `cust-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setCustomers(prev => [newCust, ...prev]);
  };

  const updateCustomer = (id: string, updated: Partial<Customer>) => {
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...updated } : c));
    // Also update customer name on denormalized invoices
    if (updated.name) {
      setInvoices(prev => prev.map(inv => inv.customerId === id ? { ...inv, customerName: updated.name! } : inv));
    }
  };

  const deleteCustomer = (id: string) => {
    setCustomers(prev => prev.filter(c => c.id !== id));
  };

  // Helper to re-calculate values for an invoice
  const calculateInvoiceTotals = (
    items: Invoice['items'],
    gstType: Invoice['gstType'],
    discountType: Invoice['discountType'],
    discountValue: Invoice['discountValue']
  ) => {
    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
    
    let discountAmount = 0;
    if (discountType === 'percentage') {
      discountAmount = (subtotal * discountValue) / 100;
    } else {
      discountAmount = discountValue;
    }
    
    // Total taxable value after discount (distributed proportionally or just simple deduction)
    const taxableTotal = Math.max(0, subtotal - discountAmount);
    const scaleFactor = subtotal > 0 ? taxableTotal / subtotal : 0;

    let cgstAmount = 0;
    let sgstAmount = 0;
    let igstAmount = 0;

    items.forEach(item => {
      const itemTaxable = (item.quantity * item.rate) * scaleFactor;
      const taxRate = item.gstRate / 100;
      const itemTax = itemTaxable * taxRate;

      if (gstType === 'CGST_SGST') {
        cgstAmount += itemTax / 2;
        sgstAmount += itemTax / 2;
      } else {
        igstAmount += itemTax;
      }
    });

    const grandTotal = Math.round(taxableTotal + cgstAmount + sgstAmount + igstAmount);

    return {
      subtotal,
      discountAmount: Math.round(discountAmount * 100) / 100,
      cgstAmount: Math.round(cgstAmount * 100) / 100,
      sgstAmount: Math.round(sgstAmount * 100) / 100,
      igstAmount: Math.round(igstAmount * 100) / 100,
      grandTotal
    };
  };

  const addInvoice = (invData: Omit<Invoice, 'id' | 'subtotal' | 'cgstAmount' | 'sgstAmount' | 'igstAmount' | 'discountAmount' | 'grandTotal'>) => {
    const totals = calculateInvoiceTotals(
      invData.items,
      invData.gstType,
      invData.discountType,
      invData.discountValue
    );

    const newInv: Invoice = {
      ...invData,
      ...totals,
      id: `inv-${Date.now()}`
    };

    setInvoices(prev => [newInv, ...prev]);

    // Update freemium limits tracker for the month
    if (newInv.type === 'invoice') {
      setSubscription(prev => ({
        ...prev,
        invoiceCount: prev.invoiceCount + 1
      }));
    }

    return newInv;
  };

  const updateInvoice = (id: string, updated: Partial<Invoice>) => {
    setInvoices(prev => prev.map(inv => {
      if (inv.id !== id) return inv;
      const merged = { ...inv, ...updated };
      
      // If items, gstType, or discount configuration changes, recalculate
      if (updated.items || updated.gstType || updated.discountType || updated.discountValue !== undefined) {
        const totals = calculateInvoiceTotals(
          merged.items,
          merged.gstType,
          merged.discountType,
          merged.discountValue
        );
        return { ...merged, ...totals };
      }
      return merged;
    }));
  };

  const deleteInvoice = (id: string) => {
    setInvoices(prev => prev.filter(inv => inv.id !== id));
  };

  const convertQuotationToInvoice = (quotationId: string) => {
    setInvoices(prev => prev.map(inv => {
      if (inv.id === quotationId && inv.type === 'quotation') {
        return {
          ...inv,
          type: 'invoice',
          invoiceNumber: inv.invoiceNumber.replace('QTN', 'INV'),
          status: 'Pending' as InvoiceStatus
        };
      }
      return inv;
    }));

    setSubscription(prev => ({
      ...prev,
      invoiceCount: prev.invoiceCount + 1
    }));
  };

  const recordPayment = (invoiceId: string, method: string, notes?: string) => {
    const dateStr = new Date().toISOString().split('T')[0];
    updateInvoice(invoiceId, {
      status: 'Paid',
      paymentMethod: method,
      paidDate: dateStr,
      notes: notes ? notes : undefined
    });
  };

  const addReminder = (remData: Omit<FollowUpReminder, 'id' | 'status'>) => {
    const newRem: FollowUpReminder = {
      ...remData,
      id: `rem-${Date.now()}`,
      status: 'Pending'
    };
    setReminders(prev => [newRem, ...prev]);
  };

  const sendReminderSimulated = async (reminderId: string) => {
    setReminders(prev => prev.map(r => r.id === reminderId ? { ...r, status: 'Sending' } : r));
    
    // Simulate API network transmission delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    setReminders(prev => prev.map(r => r.id === reminderId ? {
      ...r,
      status: 'Sent',
      sentAt: new Date().toISOString()
    } : r));
  };

  const upgradeSubscription = (tier: 'Free' | 'Pro' | 'Enterprise') => {
    setSubscription(prev => ({
      ...prev,
      tier,
      limit: tier === 'Free' ? 5 : tier === 'Pro' ? 100 : 999999
    }));
  };

  const resetToMock = () => {
    setBusinessProfile(mockBusinessProfile);
    setCustomers(mockCustomers);
    setInvoices(mockInvoices);
    setReminders(mockReminders);
    setSubscription(mockSubscription);
    setIsLoggedIn(true);
  };

  return (
    <SaaSContext.Provider value={{
      isLoggedIn,
      login,
      logout,
      businessProfile,
      updateBusinessProfile,
      customers,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      invoices,
      addInvoice,
      updateInvoice,
      deleteInvoice,
      convertQuotationToInvoice,
      recordPayment,
      reminders,
      addReminder,
      sendReminderSimulated,
      subscription,
      upgradeSubscription,
      resetToMock
    }}>
      {children}
    </SaaSContext.Provider>
  );
};

export const useSaaS = () => {
  const context = useContext(SaaSContext);
  if (context === undefined) {
    throw new Error('useSaaS must be used within a SaaSProvider');
  }
  return context;
};
