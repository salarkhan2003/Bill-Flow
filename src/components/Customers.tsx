import React, { useState } from 'react';
import { useSaaS } from '../context/SaaSContext';
import { Customer, Invoice } from '../types';
import { 
  Users, Search, Plus, Mail, Phone, MapPin, FileSpreadsheet, 
  Trash2, Edit, ChevronRight, FileText, CheckCircle, AlertTriangle, X
} from 'lucide-react';

export const Customers: React.FC = () => {
  const { customers, addCustomer, updateCustomer, deleteCustomer, invoices } = useSaaS();
  
  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  
  // Customer Form Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [formGstin, setFormGstin] = useState('');
  const [formAddress, setFormAddress] = useState('');
  const [formNotes, setFormNotes] = useState('');
  const [errMessage, setErrMessage] = useState('');

  // Metrics
  const totalClientsCount = customers.length;
  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (c.phone && c.phone.includes(searchTerm)) ||
    (c.gstin && c.gstin.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // Aggregated data per customer
  const getCustomerStats = (customerId: string) => {
    const custInvoices = invoices.filter(inv => inv.customerId === customerId && inv.type === 'invoice');
    const totalInvoiced = custInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);
    const paidSum = custInvoices.filter(i => i.status === 'Paid').reduce((sum, inv) => sum + inv.grandTotal, 0);
    const pendingSum = custInvoices.filter(i => i.status === 'Pending' || i.status === 'Overdue').reduce((sum, inv) => sum + inv.grandTotal, 0);
    return {
      totalInvoiced,
      paidSum,
      pendingSum,
      count: custInvoices.length
    };
  };

  const handleOpenAdd = () => {
    setFormName('');
    setFormEmail('');
    setFormPhone('');
    setFormGstin('');
    setFormAddress('');
    setFormNotes('');
    setErrMessage('');
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (c: Customer) => {
    setSelectedCustomer(c);
    setFormName(c.name);
    setFormEmail(c.email || '');
    setFormPhone(c.phone || '');
    setFormGstin(c.gstin || '');
    setFormAddress(c.address || '');
    setFormNotes(c.notes || '');
    setErrMessage('');
    setIsEditModalOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setErrMessage('Customer name is required');
      return;
    }
    addCustomer({
      name: formName,
      email: formEmail,
      phone: formPhone,
      gstin: formGstin.toUpperCase() || undefined,
      address: formAddress || undefined,
      notes: formNotes || undefined
    });
    setIsAddModalOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;
    if (!formName.trim()) {
      setErrMessage('Customer name is required');
      return;
    }
    updateCustomer(selectedCustomer.id, {
      name: formName,
      email: formEmail,
      phone: formPhone,
      gstin: formGstin.toUpperCase() || undefined,
      address: formAddress || undefined,
      notes: formNotes || undefined
    });
    
    // Update the selected customer detail pane
    setSelectedCustomer(prev => prev ? {
      ...prev,
      name: formName,
      email: formEmail,
      phone: formPhone,
      gstin: formGstin.toUpperCase() || undefined,
      address: formAddress || undefined,
      notes: formNotes || undefined
    } : null);

    setIsEditModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this customer? This will remove them from your active CRM register.')) {
      deleteCustomer(id);
      setSelectedCustomer(null);
    }
  };

  return (
    <div id="customers-tab" className="space-y-6 animate-fade-in relative">
      
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">Customer CRM Directory</h2>
          <p className="text-xs text-slate-400">Add, monitor ledger balances, and check contacts of active commercial purchasers.</p>
        </div>
        <button 
          onClick={handleOpenAdd}
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2.5 px-4 text-xs font-semibold flex items-center justify-center gap-2 transition-colors self-start sm:self-auto shadow-md shadow-indigo-100"
        >
          <Plus className="w-4 h-4" />
          <span>Add Custom Client</span>
        </button>
      </div>

      {/* CRM Stats grids */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">SME Directory Size</span>
          <span className="text-xl font-extrabold text-slate-900 block mt-1">{totalClientsCount} Registered</span>
        </div>
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Active Debtors</span>
          <span className="text-xl font-extrabold text-amber-600 block mt-1">
            {customers.filter(c => getCustomerStats(c.id).pendingSum > 0).length} Overdue Dues
          </span>
        </div>
        <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm col-span-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Active GST Compliant Clients</span>
          <span className="text-xl font-extrabold text-indigo-700 block mt-1">
            {customers.filter(c => c.gstin).length} with valid GSTINs
          </span>
        </div>
      </div>

      {/* Search Bar & Split View Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Customer Directory List column */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
          
          {/* Search box */}
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by client name, email, phone, or GST number..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 pl-9 pr-4 text-xs font-medium transition-colors outline-none text-slate-900"
            />
          </div>

          {/* Table list */}
          {filteredCustomers.length === 0 ? (
            <div className="p-12 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-xs font-bold text-slate-700">No Customers Found</p>
              <p className="text-[11px] text-slate-400 mt-1">Try refining your search text or add a fresh account above.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto pr-1">
              {filteredCustomers.map(c => {
                const stats = getCustomerStats(c.id);
                const isSelected = selectedCustomer?.id === c.id;
                return (
                  <div 
                    key={c.id} 
                    onClick={() => setSelectedCustomer(c)}
                    className={`p-3.5 flex items-center justify-between gap-4 hover:bg-indigo-50/20 cursor-pointer rounded-xl transition-all ${isSelected ? 'bg-indigo-50 border-l-4 border-l-indigo-600' : ''}`}
                  >
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-slate-900">{c.name}</h4>
                      
                      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1">
                        {c.email && (
                          <span className="text-[10px] text-slate-400 flex items-center gap-1 font-medium scale-95 origin-left">
                            <Mail className="w-3 h-3 text-slate-400" />
                            <span>{c.email}</span>
                          </span>
                        )}
                        {c.phone && (
                          <span className="text-[10px] text-slate-400 flex items-center gap-1 font-medium scale-95 origin-left">
                            <Phone className="w-3 h-3 text-slate-400" />
                            <span>{c.phone}</span>
                          </span>
                        )}
                        {c.gstin && (
                          <span className="text-[10px] text-indigo-600 bg-indigo-50 font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider scale-95 origin-left border border-indigo-100">
                            GSTIN: {c.gstin}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="block text-[11px] font-extrabold text-slate-900 font-mono">
                        ₹{stats.totalInvoiced.toLocaleString('en-IN')}
                      </span>
                      <span className="block text-[9px] uppercase font-bold text-slate-400 tracking-wider">
                        {stats.count} bills generated
                      </span>
                      {stats.pendingSum > 0 ? (
                        <span className="inline-flex items-center gap-0.5 text-[9px] text-rose-600 font-bold bg-rose-50 px-1 py-0.5 rounded mt-1 border border-rose-100">
                          <AlertTriangle className="w-2.5 h-2.5" />
                          <span>₹{stats.pendingSum.toLocaleString('en-IN')} due</span>
                        </span>
                      ) : stats.totalInvoiced > 0 ? (
                        <span className="inline-flex items-center gap-0.5 text-[9px] text-emerald-600 font-bold bg-emerald-50 px-1 py-0.5 rounded mt-1 border border-emerald-100">
                          <CheckCircle className="w-2.5 h-2.5" />
                          <span>Cleared</span>
                        </span>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

        {/* Selected Customer side Details Pane */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm sticky top-24 min-h-[400px]">
          {selectedCustomer ? (
            <div className="space-y-5">
              
              {/* Header inside side block */}
              <div className="flex justify-between items-start gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-bold text-slate-950 text-base">{selectedCustomer.name}</h3>
                  <span className="text-[10px] text-slate-400 block font-mono">Registered {new Date(selectedCustomer.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex gap-1">
                  <button 
                    onClick={() => handleOpenEdit(selectedCustomer)}
                    className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 hover:text-indigo-600 transition-colors"
                    title="Edit Customer Profile"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => handleDelete(selectedCustomer.id)}
                    className="p-1.5 bg-slate-50 border border-rose-100 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Remove Profile"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* CRM properties */}
              <div className="space-y-3.5 text-xs">
                
                {selectedCustomer.gstin && (
                  <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl">
                    <span className="block text-[9px] uppercase font-bold tracking-wider text-indigo-500">GSTIN TAX-IDENTIFIER</span>
                    <span className="block text-xs font-mono font-bold mt-0.5 text-indigo-950 uppercase">{selectedCustomer.gstin}</span>
                  </div>
                )}

                <div className="space-y-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Contact Particulars</span>
                  {selectedCustomer.email && (
                    <div className="flex items-center gap-2.5 text-slate-600 border border-slate-100 p-2 rounded-lg">
                      <Mail className="w-4 h-4 text-slate-400" />
                      <a href={`mailto:${selectedCustomer.email}`} className="hover:underline hover:text-indigo-600 truncate">{selectedCustomer.email}</a>
                    </div>
                  )}
                  {selectedCustomer.phone && (
                    <div className="flex items-center gap-2.5 text-slate-600 border border-slate-100 p-2 rounded-lg">
                      <Phone className="w-4 h-4 text-slate-400" />
                      <span className="font-mono">{selectedCustomer.phone}</span>
                    </div>
                  )}
                  {selectedCustomer.address && (
                    <div className="flex items-start gap-2.5 text-slate-600 border border-slate-100 p-2.5 rounded-lg leading-relaxed">
                      <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      <span>{selectedCustomer.address}</span>
                    </div>
                  )}
                </div>

                {selectedCustomer.notes && (
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">Administrative Notes</span>
                    <p className="p-2.5 bg-amber-50 text-amber-800 border border-amber-100 rounded-lg text-[11px] leading-relaxed">
                      {selectedCustomer.notes}
                    </p>
                  </div>
                )}

                {/* Ledgers per customer summary */}
                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Financial Summary</span>
                  
                  <div className="grid grid-cols-2 gap-3.5 text-center">
                    <div className="p-2.5 bg-slate-50 border border-slate-200/60 rounded-xl">
                      <span className="text-[10px] text-slate-500 block">Paid Clearance</span>
                      <span className="text-sm font-extrabold text-emerald-600 font-mono">
                        ₹{getCustomerStats(selectedCustomer.id).paidSum.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="p-2.5 bg-slate-50 border border-slate-200/60 rounded-xl">
                      <span className="text-[10px] text-slate-500 block font-semibold">Unpaid Debts</span>
                      <span className="text-sm font-extrabold text-rose-600 font-mono">
                        ₹{getCustomerStats(selectedCustomer.id).pendingSum.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>

              </div>
              
            </div>
          ) : (
            <div className="h-[350px] flex flex-col justify-center items-center text-center p-6 bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl">
              <Users className="w-8 h-8 text-slate-300 mb-3" />
              <p className="text-xs font-bold text-slate-700">Detailed Client Folder</p>
              <p className="text-[11px] text-slate-400 mt-1 max-w-xs leading-relaxed">Select a client profile from the CRM list to audit properties, check log histories, edit records, or delete files.</p>
            </div>
          )}
        </div>

      </div>

      {/* ================================== MODAL: ADD CLIENT ================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 sm:p-8 shadow-2xl border border-slate-200 relative overflow-hidden">
            <button 
              onClick={() => setIsAddModalOpen(false)}
              className="absolute right-5 top-5 p-1 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 rounded-full transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="text-[10px] uppercase font-extrabold tracking-wider bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full px-2.5">CRM System Portal</span>
            <h3 className="text-lg font-bold text-slate-950 mt-2 mb-1">Create Customer CRM Profile</h3>
            <p className="text-xs text-slate-400 mb-5">Create a clean contact dossier for commercial invoices, quotations, and collection trackings.</p>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              {errMessage && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs font-bold">
                  {errMessage}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Customer Name *</label>
                  <input 
                    type="text" 
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g., Synergy Digital"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 px-3 text-xs font-medium transition-colors outline-none text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tax ID / GSTIN (Optional)</label>
                  <input 
                    type="text" 
                    value={formGstin}
                    onChange={(e) => setFormGstin(e.target.value)}
                    placeholder="e.g., 27AAACS1234E1Z1"
                    maxLength={15}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 px-3 text-xs font-medium uppercase font-mono transition-colors outline-none text-slate-900 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address</label>
                  <input 
                    type="email" 
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="accounts@client.com"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 px-3 text-xs font-medium transition-colors outline-none text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number (with Code)</label>
                  <span className="text-[10px] text-slate-400 block -mt-1 mb-1">Required for WhatsApp reminders</span>
                  <input 
                    type="text" 
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="e.g., +91 98765 43210"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 px-3 text-xs font-medium transition-colors outline-none text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Billing Address</label>
                <textarea 
                  rows={2}
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="Street details, State, Zip Code..."
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 px-3 text-xs font-medium transition-colors outline-none text-slate-900 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Internal Reference Notes</label>
                <textarea 
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Credit limitations, special instructions, contact points..."
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 px-3 text-xs font-medium transition-colors outline-none text-slate-900 resize-none"
                />
              </div>

              <div className="flex gap-3.5 pt-4 border-t border-slate-100 justify-end">
                <button 
                  type="button" 
                  onClick={() => setIsAddModalOpen(false)}
                  className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="py-2.5 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors shadow-md shadow-indigo-100"
                >
                  Save Customer Dossier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================================== MODAL: EDIT CLIENT ================================== */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl w-full max-w-lg p-6 sm:p-8 shadow-2xl border border-slate-200 relative overflow-hidden">
            <button 
              onClick={() => setIsEditModalOpen(false)}
              className="absolute right-5 top-5 p-1 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 rounded-full transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <span className="text-[10px] uppercase font-extrabold tracking-wider bg-amber-50 text-amber-700 px-3 py-1 rounded-full px-2.5">CRM System Portal</span>
            <h3 className="text-lg font-bold text-slate-950 mt-2 mb-1">Edit Customer Dossier</h3>
            <p className="text-xs text-slate-400 mb-5">Revise billing profiles or modify commercial address properties for invoices.</p>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              {errMessage && (
                <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs font-bold">
                  {errMessage}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Customer Name *</label>
                  <input 
                    type="text" 
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g., Synergy Digital"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 px-3 text-xs font-medium transition-colors outline-none text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tax ID / GSTIN</label>
                  <input 
                    type="text" 
                    value={formGstin}
                    onChange={(e) => setFormGstin(e.target.value)}
                    placeholder="e.g., 27AAACS1234E1Z1"
                    maxLength={15}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 px-3 text-xs font-medium uppercase font-mono transition-colors outline-none text-slate-900 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address</label>
                  <input 
                    type="email" 
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="accounts@client.com"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 px-3 text-xs font-medium transition-colors outline-none text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number</label>
                  <input 
                    type="text" 
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 px-3 text-xs font-medium transition-colors outline-none text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Billing Address</label>
                <textarea 
                  rows={2}
                  value={formAddress}
                  onChange={(e) => setFormAddress(e.target.value)}
                  placeholder="Street details, State, Zip Code..."
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 px-3 text-xs font-medium transition-colors outline-none text-slate-900 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Reference Notes</label>
                <textarea 
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Credit limitations, special instructions, contact points..."
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 px-3 text-xs font-medium transition-colors outline-none text-slate-900 resize-none"
                />
              </div>

              <div className="flex gap-3.5 pt-4 border-t border-slate-100 justify-end">
                <button 
                  type="button" 
                  onClick={() => setIsEditModalOpen(false)}
                  className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="py-2.5 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-colors shadow-md shadow-indigo-100"
                >
                  Save Revisions
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
