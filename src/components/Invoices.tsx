import React, { useState, useEffect } from 'react';
import { useSaaS } from '../context/SaaSContext';
import { Invoice, InvoiceItem, Customer, InvoiceStatus } from '../types';
import { 
  FileText, Search, Plus, Filter, ArrowUpRight, TrendingUp, CheckCircle, 
  Clock, AlertTriangle, AlertCircle, Trash2, Printer, ChevronRight, X, Sparkles,
  ShoppingBag, Check, Building2, CreditCard
} from 'lucide-react';

interface InvoicesProps {
  activeInvoiceId?: string | null;
  setActiveInvoiceId?: (id: string | null) => void;
}

export const Invoices: React.FC<InvoicesProps> = ({ activeInvoiceId, setActiveInvoiceId }) => {
  const { 
    invoices, customers, addInvoice, updateInvoice, deleteInvoice, 
    convertQuotationToInvoice, recordPayment, subscription, businessProfile 
  } = useSaaS();

  // Selected invoice for detail view modal
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  
  // Tab within invoicing: Invoices vs Quotations
  const [invoiceTypeFilter, setInvoiceTypeFilter] = useState<'invoice' | 'quotation'>('invoice');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals / Drawer State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLimitWarnOpen, setIsLimitWarnOpen] = useState(false);
  const [isRecordPaymentOpen, setIsRecordPaymentOpen] = useState(false);
  
  // Record payment form fields
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [paymentNotes, setPaymentNotes] = useState('');

  // Invoice Form Fields
  const [formType, setFormType] = useState<'invoice' | 'quotation'>('invoice');
  const [formInvoiceNumber, setFormInvoiceNumber] = useState('');
  const [formCustomerId, setFormCustomerId] = useState('');
  const [formDate, setFormDate] = useState('');
  const [formDueDate, setFormDueDate] = useState('');
  const [formGstType, setFormGstType] = useState<'CGST_SGST' | 'IGST'>('CGST_SGST');
  const [formDiscountType, setFormDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [formDiscountValue, setFormDiscountValue] = useState<number>(0);
  const [formNotes, setFormNotes] = useState('');
  const [formTerms, setFormTerms] = useState('');
  const [formItems, setFormItems] = useState<InvoiceItem[]>([
    { id: '1', description: '', hsnCode: '', quantity: 1, rate: 0, gstRate: 18, amount: 0 }
  ]);
  const [formError, setFormError] = useState('');

  // AI item configuration lookup states
  const [aiItemLoadingId, setAiItemLoadingId] = useState<string | null>(null);

  const handleAiFillRow = async (itemId: string, currentText: string) => {
    if (!currentText.trim()) return;
    setAiItemLoadingId(itemId);
    try {
      const res = await fetch('/api/ai/generate-item', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemName: currentText })
      });
      if (res.ok) {
        const data = await res.json();
        setFormItems(prev => prev.map(item => {
          if (item.id !== itemId) return item;
          const updated = { 
            ...item, 
            description: data.description || item.description,
            hsnCode: data.hsnCode || item.hsnCode,
            rate: data.suggestedPrice || item.rate,
            gstRate: data.gstRate !== undefined ? Number(data.gstRate) : item.gstRate
          };
          updated.amount = updated.quantity * updated.rate;
          return updated;
        }));
      }
    } catch (err) {
      console.error('AI Row auto-fill failure:', err);
    } finally {
      setAiItemLoadingId(null);
    }
  };

  // Sync incoming props for quick views
  useEffect(() => {
    if (activeInvoiceId) {
      const found = invoices.find(inv => inv.id === activeInvoiceId);
      if (found) {
        setSelectedInvoice(found);
      }
      if (setActiveInvoiceId) {
        setActiveInvoiceId(null); // consume it
      }
    }
  }, [activeInvoiceId, invoices, setActiveInvoiceId]);

  // Compute stats
  const activeInvoicesList = invoices.filter(inv => inv.type === invoiceTypeFilter);
  const filteredList = activeInvoicesList.filter(inv => {
    const matchesStatus = statusFilter === 'All' || inv.status === statusFilter;
    const matchesSearch = inv.customerName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          inv.items.some(it => it.description.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  // Calculate invoice count for the sequence generator
  useEffect(() => {
    if (isFormOpen) {
      const year = new Date().getFullYear();
      const nextYear = (year + 1).toString().substring(2);
      const count = invoices.filter(inv => inv.type === formType).length + 1;
      const prefix = formType === 'invoice' ? 'INV' : 'QTN';
      const formattedNum = `${prefix}/${year}-${nextYear}/${String(count).padStart(3, '0')}`;
      setFormInvoiceNumber(formattedNum);
    }
  }, [isFormOpen, formType, invoices]);

  // Set default dates when opening form
  useEffect(() => {
    if (isFormOpen) {
      const today = new Date().toISOString().split('T')[0];
      const thirtyDaysLater = new Date();
      thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 15);
      const dueStr = thirtyDaysLater.toISOString().split('T')[0];
      
      setFormDate(today);
      setFormDueDate(dueStr);
      setFormNotes(formType === 'invoice' ? 'Thank you for your business. Please clear the pending dues within the terms.' : 'This quotation represents estimates only. Final numbers may vary upon contract sign.');
      setFormTerms('1. Disputes if any subject to city jurisdiction.\n2. Goods once delivered cannot be returned.\n3. Late payment fees of 2% index fee is applicable on overdue accounts.');
    }
  }, [isFormOpen, formType]);

  // Handle invoice item modifications
  const handleItemChange = (itemId: string, field: keyof InvoiceItem, value: any) => {
    setFormItems(prev => prev.map(item => {
      if (item.id !== itemId) return item;
      
      const updated = { ...item, [field]: value };
      
      // enforce types & sanitize
      if (field === 'quantity') updated.quantity = Math.max(1, Number(value));
      if (field === 'rate') updated.rate = Math.max(0, Number(value));
      if (field === 'gstRate') updated.gstRate = Number(value);
      
      updated.amount = updated.quantity * updated.rate;
      return updated;
    }));
  };

  const addItemRow = () => {
    const newId = String(Date.now());
    setFormItems(prev => [
      ...prev, 
      { id: newId, description: '', hsnCode: '', quantity: 1, rate: 0, gstRate: 18, amount: 0 }
    ]);
  };

  const removeItemRow = (itemId: string) => {
    if (formItems.length === 1) return; // keep at least one
    setFormItems(prev => prev.filter(it => it.id !== itemId));
  };

  // Run live total calculations inside form
  const getLiveTotals = () => {
    const subtotal = formItems.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
    
    let discountAmount = 0;
    if (formDiscountType === 'percentage') {
      discountAmount = (subtotal * formDiscountValue) / 100;
    } else {
      discountAmount = formDiscountValue;
    }
    
    const taxableTotal = Math.max(0, subtotal - discountAmount);
    const scaleFactor = subtotal > 0 ? taxableTotal / subtotal : 0;

    let cgstAmount = 0;
    let sgstAmount = 0;
    let igstAmount = 0;

    formItems.forEach(item => {
      const itemTaxable = (item.quantity * item.rate) * scaleFactor;
      const taxRate = item.gstRate / 100;
      const itemTax = itemTaxable * taxRate;

      if (formGstType === 'CGST_SGST') {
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

  const formTotals = getLiveTotals();

  // Create invoice
  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Check freemium limits!
    if (formType === 'invoice' && subscription.tier === 'Free' && subscription.invoiceCount >= subscription.limit) {
      setIsLimitWarnOpen(true);
      return;
    }

    if (!formCustomerId) {
      setFormError('Please select a customer.');
      return;
    }

    if (formItems.some(it => !it.description.trim() || it.rate <= 0)) {
      setFormError('All items must have a description and a valid base rate.');
      return;
    }

    const selectedCustObj = customers.find(c => c.id === formCustomerId);
    if (!selectedCustObj) {
      setFormError('Customer is invalid.');
      return;
    }

    const newInv = addInvoice({
      invoiceNumber: formInvoiceNumber,
      type: formType,
      customerId: formCustomerId,
      customerName: selectedCustObj.name,
      date: formDate,
      dueDate: formDueDate,
      items: formItems,
      notes: formNotes || undefined,
      terms: formTerms || undefined,
      gstType: formGstType,
      discountType: formDiscountType,
      discountValue: formDiscountValue,
      status: formType === 'invoice' ? 'Pending' : 'Draft'
    });

    // Close form and open a preview of the new invoice!
    setIsFormOpen(false);
    setSelectedInvoice(newInv);
  };

  const handleRecordPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    recordPayment(selectedInvoice.id, paymentMethod, paymentNotes);
    setIsRecordPaymentOpen(false);
    
    // Refresh modal
    setSelectedInvoice(prev => prev ? {
      ...prev,
      status: 'Paid',
      paymentMethod,
      paidDate: new Date().toISOString().split('T')[0],
      notes: paymentNotes || undefined
    } : null);
  };

  const handleConvertQuote = () => {
    if (!selectedInvoice || selectedInvoice.type !== 'quotation') return;
    
    // Check limits before converting quote to invoice
    if (subscription.tier === 'Free' && subscription.invoiceCount >= subscription.limit) {
      setIsLimitWarnOpen(true);
      return;
    }

    convertQuotationToInvoice(selectedInvoice.id);
    
    // Update preview details
    setSelectedInvoice(prev => prev ? {
      ...prev,
      type: 'invoice',
      invoiceNumber: prev.invoiceNumber.replace('QTN', 'INV'),
      status: 'Pending'
    } : null);
  };

  const handleDeleteInvoice = (id: string) => {
    if (confirm('Are you serious about deleting this transaction record? This action is irreversible.')) {
      deleteInvoice(id);
      setSelectedInvoice(null);
    }
  };

  // Browser Native Window Print Implementation
  const triggerWindowPrint = () => {
    const detailContent = document.getElementById('printable-tax-invoice');
    if (!detailContent) return;

    // Create a temporary print stylesheet
    const style = document.createElement('style');
    style.innerHTML = `
      @media print {
        body * {
          visibility: hidden !important;
        }
        #printable-tax-invoice, #printable-tax-invoice * {
          visibility: visible !important;
        }
        #printable-tax-invoice {
          position: absolute !important;
          left: 0 !important;
          top: 0 !important;
          width: 100% !important;
          margin: 0 !important;
          padding: 20px !important;
          background: white !important;
          font-family: sans-serif !important;
        }
        .no-print {
          display: none !important;
        }
      }
    `;
    document.head.appendChild(style);
    
    // Trigger print
    window.print();
    
    // Clean up style
    setTimeout(() => {
      document.head.removeChild(style);
    }, 500);
  };

  return (
    <div id="invoices-tab" className="space-y-6 animate-fade-in relative">
      
      {/* Header, Switcher, & Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Quotations & GST Invoices</h2>
          <p className="text-xs text-slate-400">Generate commercial tax bills, track outstanding milestones, and manage estimates.</p>
        </div>
        <button 
          onClick={() => {
            if (customers.length === 0) {
              alert('Please create at least one customer in the Customers tab before invoicing.');
              return;
            }
            setFormType(invoiceTypeFilter);
            setFormCustomerId(customers[0]?.id || '');
            setFormItems([{ id: '1', description: '', hsnCode: '', quantity: 1, rate: 0, gstRate: 18, amount: 0 }]);
            setFormDiscountValue(0);
            setFormError('');
            setIsFormOpen(true);
          }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-2 transition-colors self-start sm:self-auto shadow-md shadow-indigo-100"
        >
          <Plus className="w-4 h-4" />
          <span>New {invoiceTypeFilter === 'invoice' ? 'Direct Invoice' : 'Deal Quotation'}</span>
        </button>
      </div>

      {/* Sub-navigation filtering (invoice vs quotation tabs and state filters) */}
      <div className="flex flex-col md:flex-row justify-between gap-4 border-b border-slate-200 pb-1">
        <div className="flex bg-slate-100 p-1 rounded-xl max-w-max">
          <button 
            onClick={() => { setInvoiceTypeFilter('invoice'); setStatusFilter('All'); }}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${invoiceTypeFilter === 'invoice' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
          >
            <span>GST Tax Invoices</span>
            <span className="px-1.5 py-0.5 text-[10px] bg-indigo-50 text-indigo-600 rounded-full font-bold">
              {invoices.filter(i => i.type === 'invoice').length}
            </span>
          </button>
          <button 
            onClick={() => { setInvoiceTypeFilter('quotation'); setStatusFilter('All'); }}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 ${invoiceTypeFilter === 'quotation' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
          >
            <span>Quotations / Estimates</span>
            <span className="px-1.5 py-0.5 text-[10px] bg-slate-200 text-slate-700 rounded-full font-bold">
              {invoices.filter(i => i.type === 'quotation').length}
            </span>
          </button>
        </div>

        {/* State filters */}
        <div className="flex flex-wrap gap-2">
          {invoiceTypeFilter === 'invoice' ? (
            ['All', 'Pending', 'Paid', 'Overdue'].map(st => (
              <button 
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all ${statusFilter === st ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white border-slate-200 hover:border-slate-350 text-slate-600'}`}
              >
                {st} Bills
              </button>
            ))
          ) : (
            ['All', 'Draft', 'Sent'].map(st => (
              <button 
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all ${statusFilter === st ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'bg-white border-slate-200 hover:border-slate-350 text-slate-600'}`}
              >
                {st} Estimates
              </button>
            ))
          )}
        </div>
      </div>

      {/* Main invoices grid card with dynamic search */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
          <input 
            type="text" 
            placeholder={`Search total bills by client name, item logs, or receipt tags...`} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 pl-9 pr-4 text-xs font-medium transition-colors outline-none text-slate-900"
          />
        </div>

        {/* List mapping */}
        {filteredList.length === 0 ? (
          <div className="p-16 text-center bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-xs font-bold text-slate-700">No {invoiceTypeFilter} records found</p>
            <p className="text-[11px] text-slate-400 mt-1">Refine your active filters, search criteria, or click "New Receipt" to compile records.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredList.map(inv => {
              const overdue = inv.status === 'Overdue';
              const paid = inv.status === 'Paid';
              return (
                <div 
                  key={inv.id}
                  onClick={() => setSelectedInvoice(inv)}
                  className={`bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 cursor-pointer transition-all hover:scale-[1.01] hover:shadow relative flex flex-col justify-between h-[180px]`}
                >
                  {/* Status Indicator Bar */}
                  <div className={`absolute top-0 left-4 right-4 h-1.5 rounded-b-lg ${paid ? 'bg-emerald-500' : overdue ? 'bg-rose-500' : inv.status === 'Draft' ? 'bg-slate-300' : 'bg-amber-400'}`}></div>
                  
                  {/* Item top card */}
                  <div className="pt-2">
                    <div className="flex justify-between items-start gap-1">
                      <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">{inv.invoiceNumber}</span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase border ${paid ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : overdue ? 'bg-rose-50 text-rose-700 border-rose-100' : inv.status === 'Draft' ? 'bg-slate-50 text-slate-700 border-slate-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>
                        {inv.status}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 mt-2 truncate max-w-[200px]" title={inv.customerName}>
                      {inv.customerName}
                    </h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Date: {inv.date} • Due: {inv.dueDate}</p>
                  </div>

                  {/* Pricing footer of individual card */}
                  <div className="flex justify-between items-end border-t border-slate-100 pt-3">
                    <div>
                      <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-bold">Grand Total</span>
                      <span className="block text-sm font-extrabold text-slate-900 font-mono">₹{inv.grandTotal.toLocaleString('en-IN')}</span>
                    </div>
                    <span className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5">
                      <span>Preview Invoice</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* ================================== MODAL: PREVIEW INVOICE ================================== */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-sm flex justify-center p-4 sm:p-6 animate-fade-in no-print">
          <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl border border-slate-200 flex flex-col h-fit relative">
            
            {/* Header / Controlling Action Bar inside modal */}
            <div className="p-4 bg-slate-50 border-b border-slate-200 sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 rounded-t-3xl no-print">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                <span className="font-bold text-xs text-slate-700 uppercase tracking-wide">Document Preview Module ({selectedInvoice.invoiceNumber})</span>
              </div>
              <div className="flex items-center gap-2">
                
                {selectedInvoice.type === 'quotation' && (
                  <button 
                    onClick={handleConvertQuote}
                    className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 text-xs px-3 py-1.5 rounded-lg font-bold flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Convert Quotation to Invoice</span>
                  </button>
                )}

                {selectedInvoice.type === 'invoice' && selectedInvoice.status !== 'Paid' && (
                  <button 
                    onClick={() => setIsRecordPaymentOpen(true)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-3 py-1.5 rounded-lg font-bold"
                  >
                    Record Received Payment
                  </button>
                )}

                <button 
                  onClick={triggerWindowPrint}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 shadow"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save PDF</span>
                </button>

                <button 
                  onClick={() => handleDeleteInvoice(selectedInvoice.id)}
                  className="p-1.5 bg-rose-50 border border-rose-100 hover:bg-rose-100 text-rose-600 rounded-lg"
                  title="Delete Document"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <button 
                  onClick={() => setSelectedInvoice(null)}
                  className="p-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg ml-2"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* PREVIEW CONTAINER - REAL GST TAX COMPLIANCE SHEET! */}
            <div className="p-8 sm:p-12 overflow-x-auto" id="printable-tax-invoice">
              <div className="min-w-[650px] space-y-8 bg-white text-slate-800">
                
                {/* Header branding logo and description */}
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <span className="text-xl font-extrabold text-slate-900 tracking-tight block uppercase">{businessProfile.companyName}</span>
                    <span className="text-xs text-slate-500 font-semibold block mt-1">{businessProfile.ownerName}</span>
                    <span className="text-xs text-slate-400 block max-w-sm mt-0.5 leading-relaxed">{businessProfile.address}</span>
                    <span className="text-xs text-slate-500 font-bold block mt-1">Owner Contact: <span className="font-mono">{businessProfile.phone}</span> • {businessProfile.email}</span>
                  </div>
                  
                  <div className="text-right">
                    <span className="text-2xl font-extrabold text-slate-900 uppercase tracking-widest block font-serif">
                      {selectedInvoice.type === 'invoice' ? 'TAX INVOICE' : 'QUOTATION'}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-mono">GST System Compliance Rule 46</span>
                    
                    {businessProfile.gstin && (
                      <div className="mt-3.5 p-2 bg-slate-50 border border-slate-200 rounded-lg text-right inline-block">
                        <span className="text-[8px] uppercase font-bold text-slate-400 block">Supplying Business GSTIN</span>
                        <span className="text-xs font-bold font-mono text-slate-900 uppercase mt-0.5 block">{businessProfile.gstin}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Horizontal Divider */}
                <div className="border-t-2 border-slate-900"></div>

                {/* Invoicing particulars columns */}
                <div className="grid grid-cols-2 gap-8 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Billed Entity (Recipient):</span>
                    <span className="text-sm font-extrabold text-slate-900 block mt-1">{selectedInvoice.customerName}</span>
                    
                    {/* Extract recipient address from customers db */}
                    {(() => {
                      const cust = customers.find(c => c.id === selectedInvoice.customerId);
                      return cust ? (
                        <div className="space-y-1 mt-1 text-slate-500 leading-relaxed">
                          <p>{cust.address || 'No physical address logged.'}</p>
                          {cust.phone && <p>Contact: <span className="font-mono">{cust.phone}</span></p>}
                          {cust.email && <p>Mail: {cust.email}</p>}
                          {cust.gstin && (
                            <div className="mt-1 inline-block bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-mono font-bold tracking-wide">
                              Consignee GSTIN: {cust.gstin}
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-slate-400 mt-1">No detailed contact logs loaded.</p>
                      );
                    })()}
                  </div>

                  <div className="space-y-2 text-right">
                    <div className="grid grid-cols-2 gap-2 text-slate-600">
                      <span className="font-semibold text-slate-500">Document No:</span>
                      <span className="font-mono font-bold text-slate-950">{selectedInvoice.invoiceNumber}</span>
                      
                      <span className="font-semibold text-slate-500">Document Date:</span>
                      <span className="font-mono text-slate-950">{selectedInvoice.date}</span>
                      
                      <span className="font-semibold text-slate-500">Liability Due Date:</span>
                      <span className="font-mono text-slate-950">{selectedInvoice.dueDate}</span>
                      
                      <span className="font-semibold text-slate-500">Payment Status:</span>
                      <span className="font-bold uppercase text-slate-950">{selectedInvoice.status}</span>
                    </div>

                    {/* Paid details tracker if applicable */}
                    {selectedInvoice.status === 'Paid' && (
                      <div className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-xl inline-block text-emerald-800 text-right mt-2 self-end">
                        <span className="block text-[8px] uppercase tracking-wider font-bold">Settlement Cleared</span>
                        <span className="block text-xs font-bold mt-0.5">Cleared via {selectedInvoice.paymentMethod || 'Credit Transfer'} on {selectedInvoice.paidDate || selectedInvoice.date}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* GST Item Table breakdown */}
                <table className="w-full text-xs text-left border-collapse border border-slate-200">
                  <thead>
                    <tr className="bg-slate-900 text-white font-semibold">
                      <th className="p-2.5 border border-slate-200 text-center w-8">#</th>
                      <th className="p-2.5 border border-slate-200">Description of Goods / Services</th>
                      <th className="p-2.5 border border-slate-200 text-center w-20">HSN/SAC</th>
                      <th className="p-2.5 border border-slate-200 text-center w-12">Qty</th>
                      <th className="p-2.5 border border-slate-200 text-right w-24">Unit Rate (₹)</th>
                      <th className="p-2.5 border border-slate-200 text-right w-24">Taxable Value</th>
                      <th className="p-2.5 border border-slate-200 text-center w-16">GST (%)</th>
                      
                      {selectedInvoice.gstType === 'CGST_SGST' ? (
                        <>
                          <th className="p-2.5 border border-slate-200 text-right w-20">CGST (₹)</th>
                          <th className="p-2.5 border border-slate-200 text-right w-20">SGST (₹)</th>
                        </>
                      ) : (
                        <th className="p-2.5 border border-slate-200 text-right w-28">IGST (₹)</th>
                      )}

                      <th className="p-2.5 border border-slate-200 text-right w-28">Total (₹)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedInvoice.items.map((item, idx) => {
                      const basicAmount = item.quantity * item.rate;
                      
                      // Calculate proportional discount factor for correct split pricing
                      const scaleFactor = selectedInvoice.subtotal > 0 ? (selectedInvoice.subtotal - selectedInvoice.discountAmount) / selectedInvoice.subtotal : 0;
                      const taxableValue = basicAmount * scaleFactor;
                      
                      const taxPercent = item.gstRate;
                      const totalTaxValue = taxableValue * (taxPercent / 100);
                      const rowGrand = Math.round(taxableValue + totalTaxValue);

                      return (
                        <tr key={item.id || idx} className="hover:bg-slate-50/40">
                          <td className="p-2.5 border border-slate-200 text-center font-mono">{idx + 1}</td>
                          <td className="p-2.5 border border-slate-200 leading-relaxed font-medium text-slate-900">{item.description}</td>
                          <td className="p-2.5 border border-slate-200 text-center font-mono text-slate-500">{item.hsnCode || '-'}</td>
                          <td className="p-2.5 border border-slate-200 text-center font-mono">{item.quantity}</td>
                          <td className="p-2.5 border border-slate-200 text-right font-mono text-slate-900">{item.rate.toLocaleString('en-IN')}</td>
                          <td className="p-2.5 border border-slate-200 text-right font-mono text-slate-900">{basicAmount.toLocaleString('en-IN')}</td>
                          <td className="p-2.5 border border-slate-200 text-center font-mono text-slate-500">{item.gstRate}%</td>
                          
                          {selectedInvoice.gstType === 'CGST_SGST' ? (
                            <>
                              <td className="p-2.5 border border-slate-200 text-right font-mono text-slate-600">{(totalTaxValue / 2).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                              <td className="p-2.5 border border-slate-200 text-right font-mono text-slate-600">{(totalTaxValue / 2).toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                            </>
                          ) : (
                            <td className="p-2.5 border border-slate-200 text-right font-mono text-slate-600">{totalTaxValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</td>
                          )}

                          <td className="p-2.5 border border-slate-200 text-right font-mono font-bold text-slate-950">{rowGrand.toLocaleString('en-IN')}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {/* Subtotals & Taxes breakdown summary */}
                <div className="grid grid-cols-2 gap-8 text-xs">
                  <div>
                    {/* Bank Transfer Specifications */}
                    <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-2">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Supplier Settlement Bank Dues:</span>
                      <div className="grid grid-cols-2 gap-1 text-slate-600 font-medium scale-95 origin-left">
                        <span>Beneficiary Bank:</span>
                        <span className="font-bold text-slate-900">{businessProfile.bankName || 'Not configured'}</span>
                        
                        <span>Account Number:</span>
                        <span className="font-mono font-bold text-slate-900">{businessProfile.bankAccount || '-'}</span>
                        
                        <span>IFSC Route Code:</span>
                        <span className="font-mono font-bold text-slate-900">{businessProfile.bankIfsc || '-'}</span>
                      </div>
                    </div>

                    {selectedInvoice.notes && (
                      <div className="mt-4">
                        <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400 block mb-1">Administrative Notes:</span>
                        <p className="text-[11px] text-slate-500 leading-relaxed font-serif italic">{selectedInvoice.notes}</p>
                      </div>
                    )}
                  </div>

                  {/* Calculations and sums */}
                  <div className="space-y-2 text-right text-slate-600">
                    <div className="grid grid-cols-2 gap-2 max-w-sm ml-auto border-b border-slate-100 pb-3">
                      <span>Gross Item Subtotal:</span>
                      <span className="font-mono font-bold text-slate-950">₹{selectedInvoice.subtotal.toLocaleString('en-IN')}</span>
                      
                      <span>Discount deduction ({selectedInvoice.discountType === 'percentage' ? `${selectedInvoice.discountValue}%` : 'Flat'}):</span>
                      <span className="font-mono text-rose-600">- ₹{selectedInvoice.discountAmount.toLocaleString('en-IN')}</span>
                      
                      {selectedInvoice.gstType === 'CGST_SGST' ? (
                        <>
                          <span>Aggregate CGST Amount:</span>
                          <span className="font-mono text-slate-950">₹{selectedInvoice.cgstAmount.toLocaleString('en-IN')}</span>
                          <span>Aggregate SGST Amount:</span>
                          <span className="font-mono text-slate-950">₹{selectedInvoice.sgstAmount.toLocaleString('en-IN')}</span>
                        </>
                      ) : (
                        <>
                          <span>Aggregate IGST Amount:</span>
                          <span className="font-mono text-slate-950">₹{selectedInvoice.igstAmount.toLocaleString('en-IN')}</span>
                        </>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 max-w-sm ml-auto text-base pt-1 font-extrabold text-slate-950">
                      <span>Grand Billing Total (₹):</span>
                      <span className="font-mono underline decoration-double">₹{selectedInvoice.grandTotal.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>

                {/* Terms of Service and Authorized Signative layout */}
                <div className="pt-8 border-t border-slate-100 grid grid-cols-3 gap-6 text-[10px] text-slate-550 leading-relaxed">
                  <div className="col-span-2">
                    <span className="font-bold text-slate-700 block uppercase mb-1">Declarative Terms & Conditions:</span>
                    <p className="whitespace-pre-line text-slate-400">{selectedInvoice.terms || 'No specific commercial terms published.'}</p>
                  </div>
                  <div className="text-center flex flex-col justify-between h-20 items-center justify-self-end w-40">
                    <span className="text-[9px] uppercase font-bold text-slate-500">For {businessProfile.companyName}</span>
                    <div className="border-b border-dashed border-slate-400 w-full mb-1"></div>
                    <span className="font-bold text-slate-700 uppercase tracking-widest text-[9px]">Authorized Signatory</span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      )}

      {/* ================================== MODAL: DEBT RECORD PAYMENT ================================== */}
      {isRecordPaymentOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in no-print">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 shadow-2xl border border-slate-200 relative">
            <button 
              onClick={() => setIsRecordPaymentOpen(false)}
              className="absolute right-5 top-5 p-1 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="text-[10px] uppercase font-extrabold tracking-wider bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full">Outstanding Settlements</span>
            <h3 className="text-base font-bold text-slate-950 mt-2 mb-1">Record Cash Settlement</h3>
            <p className="text-xs text-slate-400 mb-5">Confirm receipt of payments to clear outstanding balance logs from customer ledger accounts.</p>

            <form onSubmit={handleRecordPaymentSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Payment Method / Gateway *</label>
                <select 
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 px-3 text-xs font-semibold transition-colors outline-none text-slate-900"
                >
                  <option value="Bank Transfer">Bank Transfer (IMPS/NEFT)</option>
                  <option value="UPI Channel">UPI (Business QR / GPay / PhonePe)</option>
                  <option value="Cash Clearing">Cash In Hand</option>
                  <option value="Cheque Deposit">Bank Cheque</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Internal Clearance Notes</label>
                <textarea 
                  rows={2}
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                  placeholder="e.g. Transaction Ref Txn98231 received with thanks."
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 px-3 text-xs font-medium transition-colors outline-none text-slate-900 resize-none"
                />
              </div>

              <div className="flex gap-3.5 pt-4 border-t border-slate-100 justify-end">
                <button 
                  type="button" 
                  onClick={() => setIsRecordPaymentOpen(false)}
                  className="py-2 px-3 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="py-2 px-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-100"
                >
                  Confirm Clearance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================== MODAL: INVOICE COMPILES DRAWER ================================== */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-sm flex justify-center p-4 sm:p-6 animate-fade-in no-print">
          <div className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl border border-slate-200 flex flex-col h-fit relative uppercase-no-more">
            <button 
              onClick={() => setIsFormOpen(false)}
              className="absolute right-6 top-6 p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full z-10"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6 sm:p-8 border-b border-slate-100">
              <span className="text-[10px] uppercase font-extrabold tracking-wider bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">{formType === 'invoice' ? 'TAX INVOICING SHEET' : 'ESTIMATE PROPOSAL'}</span>
              <h3 className="text-xl font-bold text-slate-950 mt-2 mb-1">Generate New GST {formType === 'invoice' ? 'Invoice' : 'Estimation'}</h3>
              <p className="text-xs text-slate-400">Compile a professional, regulatory-compliant commercial breakdown with exact SGST/CGST rules.</p>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 sm:p-8 space-y-6">
              
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs font-bold leading-relaxed flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Form settings */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Billing Type</label>
                  <select 
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as 'invoice' | 'quotation')}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 px-3 text-xs font-semibold outline-none text-slate-900"
                  >
                    <option value="invoice">GST Commercial Invoice</option>
                    <option value="quotation">Primal Quotation / Estimate</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Invoice/Quote ID *</label>
                  <input 
                    type="text" 
                    required
                    value={formInvoiceNumber}
                    onChange={(e) => setFormInvoiceNumber(e.target.value)}
                    placeholder="INV/2026-27/005"
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 rounded-xl py-2 px-3 text-xs font-mono font-bold outline-none text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tax Scheme Setup</label>
                  <select 
                    value={formGstType}
                    onChange={(e) => setFormGstType(e.target.value as 'CGST_SGST' | 'IGST')}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 px-3 text-xs font-semibold outline-none text-slate-900"
                  >
                    <option value="CGST_SGST">Local IntraState (CGST + SGST)</option>
                    <option value="IGST">Out of State InterState (IGST)</option>
                  </select>
                </div>

              </div>

              {/* Customer selection */}
              <div className="p-4 bg-slate-50 border border-slate-200/60 rounded-2xl">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Acquisition Client Profile *</label>
                <select 
                  value={formCustomerId}
                  onChange={(e) => setFormCustomerId(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-indigo-500 rounded-xl py-2.5 px-3.5 text-xs font-bold outline-none text-slate-950 shadow-sm"
                >
                  <option value="">-- Choose target customer --</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.gstin ? `[GSTIN: ${c.gstin}]` : '[Unregistered]'}
                    </option>
                  ))}
                </select>
                <span className="text-[10px] text-slate-400 block mt-1">Select from CRM roster. Addresses, email, and phone particulars are dynamically synchronized on final tax preview.</span>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Issue Date</label>
                  <input 
                    type="date" 
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl py-2 px-3 text-xs font-medium outline-none text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Dues Due Date</label>
                  <input 
                    type="date" 
                    required
                    value={formDueDate}
                    onChange={(e) => setFormDueDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white rounded-xl py-2 px-3 text-xs font-medium outline-none text-slate-900"
                  />
                </div>
              </div>

              {/* List Items table compiling section */}
              <div className="space-y-3.5 pt-2">
                <div className="flex justify-between items-center">
                  <span className="block text-xs font-bold text-slate-700 uppercase tracking-widest">Invoiced Ledger Items Block</span>
                  <button 
                    type="button"
                    onClick={addItemRow}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 bg-indigo-50 hover:bg-indigo-100/80 px-2.5 py-1 rounded-lg transition-colors border border-indigo-100"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item Line</span>
                  </button>
                </div>

                {/* Rows mapping */}
                <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                  {formItems.map((field, idx) => (
                    <div key={field.id} className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex flex-wrap sm:flex-nowrap gap-3 items-end">
                      
                      <div className="w-6 shrink-0 text-center font-mono text-slate-400 text-xs pb-2.5">
                        {idx + 1}
                      </div>

                      <div className="grow min-w-[150px]">
                        <div className="flex justify-between items-center mb-0.5">
                          <label className="block text-[10px] font-bold text-slate-500">Description *</label>
                          <button
                            type="button"
                            disabled={!field.description.trim() || aiItemLoadingId !== null}
                            onClick={() => handleAiFillRow(field.id, field.description)}
                            className="bg-indigo-50 text-indigo-700 disabled:opacity-30 text-[9px] font-extrabold px-1.5 py-0.5 rounded flex items-center gap-0.5 cursor-pointer hover:bg-indigo-100 hover:text-indigo-800 transition-colors border border-indigo-100/60 shadow-sm"
                            title="Let BillFlow AI recommend professional pricing, HSN codes, and standardize details."
                          >
                            <Sparkles className={`w-2.5 h-2.5 text-amber-500 ${aiItemLoadingId === field.id ? 'animate-spin' : 'animate-pulse'}`} />
                            <span>{aiItemLoadingId === field.id ? 'Analyzing...' : 'AI Spec'}</span>
                          </button>
                        </div>
                        <input 
                          type="text" 
                          required
                          value={field.description}
                          onChange={(e) => handleItemChange(field.id, 'description', e.target.value)}
                          placeholder="e.g. Acme service support, catering setup..."
                          className="w-full bg-white border border-slate-200 focus:border-indigo-500 rounded-xl py-1.5 px-2.5 text-xs font-semibold outline-none text-slate-900"
                        />
                      </div>

                      <div className="w-20 shrink-0">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">HSN/SAC</label>
                        <input 
                          type="text" 
                          value={field.hsnCode}
                          onChange={(e) => handleItemChange(field.id, 'hsnCode', e.target.value)}
                          placeholder="998311"
                          maxLength={6}
                          className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-2 text-xs font-mono text-center outline-none text-slate-900"
                        />
                      </div>

                      <div className="w-16 shrink-0">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Qty *</label>
                        <input 
                          type="number" 
                          required
                          value={field.quantity}
                          onChange={(e) => handleItemChange(field.id, 'quantity', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-2.5 text-xs font-mono text-center outline-none text-slate-900"
                        />
                      </div>

                      <div className="w-28 shrink-0">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Rate (₹) *</label>
                        <input 
                          type="number" 
                          required
                          value={field.rate === 0 ? '' : field.rate}
                          onChange={(e) => handleItemChange(field.id, 'rate', e.target.value)}
                          placeholder="₹"
                          className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-2.5 text-xs font-mono text-right outline-none text-slate-900"
                        />
                      </div>

                      <div className="w-20 shrink-0">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">GST Code</label>
                        <select 
                          value={field.gstRate}
                          onChange={(e) => handleItemChange(field.id, 'gstRate', e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-1 bg-white text-xs font-semibold outline-none text-slate-905"
                        >
                          <option value="18">18% GST</option>
                          <option value="12">12% GST</option>
                          <option value="5">5% GST</option>
                          <option value="28">28% GST</option>
                          <option value="0">0% Exempt</option>
                        </select>
                      </div>

                      <button 
                        type="button"
                        onClick={() => removeItemRow(field.id)}
                        disabled={formItems.length === 1}
                        className="p-2 text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-lg shrink-0 disabled:opacity-30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                    </div>
                  ))}
                </div>
              </div>

              {/* Discount selection and total review footer breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start border-t border-slate-100 pt-6">
                
                {/* Discount field */}
                <div className="space-y-4">
                  <div>
                    <span className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-1.5">Apply Trade Discounts</span>
                    <div className="flex gap-2">
                      <select 
                        value={formDiscountType}
                        onChange={(e) => setFormDiscountType(e.target.value as 'percentage' | 'fixed')}
                        className="bg-slate-50 border border-slate-200 text-xs font-bold rounded-xl px-2 py-1.5 outline-none text-slate-905"
                      >
                        <option value="percentage">Percentage (%)</option>
                        <option value="fixed">Flat Deduction (₹)</option>
                      </select>
                      
                      <input 
                        type="number" 
                        value={formDiscountValue || ''}
                        onChange={(e) => setFormDiscountValue(Math.max(0, Number(e.target.value)))}
                        placeholder={formDiscountType === 'percentage' ? 'e.g. 5%' : 'e.g. ₹5000'}
                        className="bg-slate-50 border border-slate-200 rounded-xl py-1.5 px-3 text-xs font-medium outline-none text-slate-900 grow"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Administrative Notes</label>
                    <textarea 
                      rows={2}
                      value={formNotes}
                      onChange={(e) => setFormNotes(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs outline-none text-slate-900 resize-none font-sans"
                    />
                  </div>
                </div>

                {/* Sub Calculation breakdown results block */}
                <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl text-xs space-y-2.5">
                  <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider">Estimated Receipt Summary:</span>
                  
                  <div className="space-y-1.5 border-b border-slate-200 pb-3 text-slate-600">
                    <div className="flex justify-between">
                      <span>Total Invoice Base Value:</span>
                      <span className="font-mono font-semibold text-slate-900">₹{formTotals.subtotal.toLocaleString('en-IN')}</span>
                    </div>
                    {formTotals.discountAmount > 0 && (
                      <div className="flex justify-between text-rose-600 font-medium">
                        <span>Discount Deduction:</span>
                        <span className="font-mono">- ₹{formTotals.discountAmount.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                    {formGstType === 'CGST_SGST' ? (
                      <>
                        <div className="flex justify-between">
                          <span>Output CGST Amount:</span>
                          <span className="font-mono">₹{formTotals.cgstAmount.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Output SGST Amount:</span>
                          <span className="font-mono">₹{formTotals.sgstAmount.toLocaleString('en-IN')}</span>
                        </div>
                      </>
                    ) : (
                      <div className="flex justify-between">
                        <span>Output IGST Amount:</span>
                        <span className="font-mono">₹{formTotals.igstAmount.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between text-sm font-extrabold text-slate-950 pt-1">
                    <span>Grand Compliance Total:</span>
                    <span className="font-mono text-indigo-700">₹{formTotals.grandTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>

              </div>

              {/* Submit triggers footer */}
              <div className="flex gap-4 border-t border-slate-100 pt-6 justify-end">
                <button 
                  type="button" 
                  onClick={() => setIsFormOpen(false)}
                  className="py-2.5 px-5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-colors"
                >
                  Discard Draft
                </button>
                <button 
                  type="submit" 
                  className="py-2.5 px-7 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors shadow-md shadow-indigo-100 flex items-center gap-1"
                >
                  <Check className="w-4 h-4" />
                  <span>Generate final {formType === 'invoice' ? 'Invoice' : 'Estimation'}</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ================================== MODAL: PREM LIMITS WARN ================================== */}
      {isLimitWarnOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in no-print">
          <div className="bg-white rounded-3xl w-full max-w-md p-6 sm:p-8 shadow-2xl border border-slate-200 relative overflow-hidden text-center">
            <button 
              onClick={() => setIsLimitWarnOpen(false)}
              className="absolute right-5 top-5 p-1 bg-slate-100 hover:bg-slate-200 text-slate-500 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-14 h-14 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-sm">
              <Sparkles className="w-7 h-7" />
            </div>

            <span className="text-[10px] uppercase font-bold text-indigo-600 tracking-widest bg-indigo-50 px-3 py-1 rounded-full px-2.5">Freemium Limit Exceeded</span>
            <h3 className="text-lg font-bold text-slate-950 mt-3 mb-1">Upgrade to Continue Billing</h3>
            
            <p className="text-xs text-slate-500 leading-relaxed mb-6">
              You are currently using the <span className="font-bold text-slate-700">Freemium Plan</span>, which limits small traders to <strong>{subscription.limit} commercial invoices per month</strong>. You have logged {subscription.invoiceCount} invoices, and reached your active credit capacity limit.
            </p>

            <div className="bg-slate-50 border border-slate-100 text-slate-600 rounded-xl p-3 text-left space-y-2 text-xs mb-6 font-medium">
              <span className="block text-[9px] uppercase font-bold tracking-wider text-slate-400">Unlock Premium growth properties:</span>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Unlimited invoices & estimation catalogs</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Automated WhatsApp Reminder campaign setups</span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button 
                onClick={() => {
                  setIsLimitWarnOpen(false);
                  setIsFormOpen(false);
                  const billingTab = document.querySelector('[id*="billing-tab-header"]') as HTMLButtonElement;
                  if (billingTab) billingTab.click();
                }}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-3 text-xs font-bold shadow-lg shadow-indigo-100 transition-colors uppercase tracking-wider"
              >
                Configure Subscription Tiers
              </button>
              <button 
                onClick={() => setIsLimitWarnOpen(false)}
                className="w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl py-2.5 text-xs font-semibold uppercase transition-colors"
              >
                Close Window
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
