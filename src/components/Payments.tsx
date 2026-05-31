import React, { useState } from 'react';
import { useSaaS } from '../context/SaaSContext';
import { 
  CreditCard, Search, ArrowDownCircle, CheckCircle2, RefreshCw, FileText, 
  Settings, UserPlus, Info, Calendar, DollarSign
} from 'lucide-react';

export const Payments: React.FC = () => {
  const { invoices } = useSaaS();
  const [searchTerm, setSearchTerm] = useState('');
  const [methodFilter, setMethodFilter] = useState('All');

  const paidInvoices = invoices.filter(inv => inv.type === 'invoice' && inv.status === 'Paid');
  const pendingInvoices = invoices.filter(inv => inv.type === 'invoice' && (inv.status === 'Pending' || inv.status === 'Overdue'));

  const totalClearedAmount = paidInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);
  const totalPendingAmount = pendingInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);

  // Filter paid transaction lists
  const filteredTransactions = paidInvoices.filter(t => {
    const matchesMethod = methodFilter === 'All' || t.paymentMethod === methodFilter;
    const matchesSearch = t.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (t.paymentMethod && t.paymentMethod.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesMethod && matchesSearch;
  });

  return (
    <div id="payments-tab" className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">Payment Collection Ledger</h2>
        <p className="text-xs text-slate-400">Audit all paid cash transactions, track outstanding balances, and review clear settlement reports.</p>
      </div>

      {/* Payment overview dashboard blocks */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        {/* Metric block A */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4 relative overflow-hidden">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 shrink-0">
            <ArrowDownCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-widest">Revenue Cleared</span>
            <span className="text-2xl font-extrabold text-slate-900 font-mono mt-0.5 block">₹{totalClearedAmount.toLocaleString('en-IN')}</span>
            <span className="text-[10px] text-emerald-600 font-semibold block mt-1">Confirmed bank deposits</span>
          </div>
        </div>

        {/* Metric block B */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4 relative overflow-hidden">
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 shrink-0">
            <RefreshCw className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-widest">Pending Collections</span>
            <span className="text-2xl font-extrabold text-slate-900 font-mono mt-0.5 block">₹{totalPendingAmount.toLocaleString('en-IN')}</span>
            <span className="text-[10px] text-slate-400 block mt-1">{pendingInvoices.length} active invoices outstanding</span>
          </div>
        </div>

        {/* Metric block C */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4 relative overflow-hidden">
          <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-widest">Clearance Ratio</span>
            <span className="text-2xl font-extrabold text-slate-900 font-mono mt-0.5 block">
              {(() => {
                const total = totalClearedAmount + totalPendingAmount;
                return total > 0 ? `${Math.round((totalClearedAmount / total) * 100)}%` : '0%';
              })()}
            </span>
            <span className="text-[10px] text-slate-400 block mt-1">Collection capability score</span>
          </div>
        </div>

      </div>

      {/* Filter and ledger logs table cards */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-5">
        
        {/* Navigation Filters */}
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 border-b border-slate-100 pb-4">
          <div className="flex bg-slate-100 p-1 rounded-xl max-w-max">
            {['All', 'Bank Transfer', 'UPI Channel', 'Cash Clearing', 'Cheque Deposit'].map(m => (
              <button 
                key={m}
                onClick={() => setMethodFilter(m)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors ${methodFilter === m ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
              >
                {m.replace(' Channel', '').replace(' Clearing', '').replace(' Deposit', '')}
              </button>
            ))}
          </div>

          {/* Search bar inside ledger panel */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by client name, invoice ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-1.5 pl-9 pr-4 text-xs font-semibold outline-none text-slate-900 transition-colors"
            />
          </div>
        </div>

        {/* Transaction Table list */}
        {filteredTransactions.length === 0 ? (
          <div className="p-16 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl">
            <CreditCard className="w-12 h-12 text-slate-350 mx-auto mb-3" />
            <p className="text-xs font-bold text-slate-700">No settled transactions cleared yet</p>
            <p className="text-[11px] text-slate-400 mt-1">Confirm and record dues in the "GST Tax Invoices" panel to log settlement histories.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase/not text-[10px] tracking-wider">
                  <th className="p-3">Cash Receipt Date</th>
                  <th className="p-3">Ref Invoice No</th>
                  <th className="p-3">Paying Customer CRMB</th>
                  <th className="p-3 text-center">Settlement Gateway</th>
                  <th className="p-3">Audit Memo Notes</th>
                  <th className="p-3 text-right">Cleared Sum (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                {filteredTransactions.map(t => (
                  <tr key={t.id} className="hover:bg-slate-50/40">
                    <td className="p-3 font-mono text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{t.paidDate || t.date}</span>
                      </div>
                    </td>
                    <td className="p-3 font-mono font-bold text-slate-800 uppercase tracking-wide">
                      <span className="bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">{t.invoiceNumber}</span>
                    </td>
                    <td className="p-3 text-slate-900 font-bold">{t.customerName}</td>
                    <td className="p-3 text-center">
                      <span className="inline-block px-2.5 py-1 text-[10px] font-bold tracking-wider rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 uppercase">
                        {t.paymentMethod || 'Bank Route'}
                      </span>
                    </td>
                    <td className="p-3 max-w-[200px] truncate text-slate-400 font-normal italic" title={t.notes || 'Aggregated receipt clearance'}>
                      {t.notes || 'GST commercial ledger clearance.'}
                    </td>
                    <td className="p-3 text-right font-mono font-extrabold text-slate-900">
                      ₹{t.grandTotal.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>

    </div>
  );
};
