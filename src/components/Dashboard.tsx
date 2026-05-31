import React from 'react';
import { useSaaS } from '../context/SaaSContext';
import { 
  Users, CreditCard, Clock, FileCheck, CheckCircle2, AlertCircle, 
  ArrowUpRight, Zap, ChevronRight, Sparkles, Building2
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

interface DashboardProps {
  setActiveTab: (tab: string) => void;
  setSelectedInvoiceId?: (id: string | null) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ setActiveTab, setSelectedInvoiceId }) => {
  const { invoices, customers, subscription, businessProfile } = useSaaS();

  // Metrics calculations
  const totalCustomers = customers.length;
  
  const paidInvoices = invoices.filter(inv => inv.type === 'invoice' && inv.status === 'Paid');
  const totalRevenue = paidInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);

  const pendingInvoices = invoices.filter(inv => inv.type === 'invoice' && (inv.status === 'Pending' || inv.status === 'Overdue'));
  const outstandingDues = pendingInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0);

  const activeQuotations = invoices.filter(inv => inv.type === 'quotation');
  const quotationsVolume = activeQuotations.length;

  const overdueInvoices = invoices.filter(inv => inv.type === 'invoice' && inv.status === 'Overdue');

  // Chart Data: group aggregate monthly revenues
  const chartData = [
    { month: 'Jan', sales: 45000, collected: 40000 },
    { month: 'Feb', sales: 55000, collected: 45000 },
    { month: 'Mar', sales: 98000, collected: 80000 },
    { month: 'Apr', sales: 110000, collected: 95000 },
    { month: 'May', sales: invoices.reduce((sum, inv) => sum + (inv.type === 'invoice' ? inv.grandTotal : 0), 0), collected: totalRevenue }
  ];

  const handleInvoiceQuickView = (id: string) => {
    if (setSelectedInvoiceId) {
      setSelectedInvoiceId(id);
    }
    setActiveTab('invoices');
  };

  return (
    <div id="dashboard-tab" className="space-y-8 animate-fade-in">
      
      {/* Top Banner section */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-gradient-to-r from-indigo-900 to-slate-900 text-white p-6 rounded-2xl shadow-md border border-indigo-950">
        <div>
          <div className="flex items-center gap-2 text-indigo-200 text-xs font-semibold">
            <Building2 className="w-3.5 h-3.5" />
            <span className="uppercase tracking-wider">Active Workspace</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold mt-1 tracking-tight">
            Howdy, {businessProfile.ownerName || 'Business Owner'}!
          </h2>
          <p className="text-slate-300 text-xs md:text-sm mt-1 max-w-xl">
            Logged into <strong className="text-white">{businessProfile.companyName}</strong>. Welcome to your cloud portal. Ready to invoice and streamline your collection list.
          </p>
        </div>

        {/* Freemium limit progress indicator */}
        <div className="bg-white/10 border border-white/10 backdrop-blur rounded-xl p-4 flex items-center gap-4 shrink-0 w-full sm:w-auto">
          <div className="relative w-12 h-12 flex items-center justify-center">
            {/* Simple Circular Arc SVG */}
            <svg className="absolute w-full h-full transform -rotate-90">
              <circle cx="24" cy="24" r="20" stroke="rgba(255,255,255,0.1)" strokeWidth="4" fill="transparent" />
              <circle 
                cx="24" 
                cy="24" 
                r="20" 
                stroke="#6366f1" 
                strokeWidth="4" 
                fill="transparent" 
                strokeDasharray={125}
                strokeDashoffset={125 - (125 * Math.min(subscription.invoiceCount, subscription.limit)) / subscription.limit}
              />
            </svg>
            <span className="text-[10px] font-bold text-white">{subscription.invoiceCount}/{subscription.limit}</span>
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold tracking-wider text-indigo-300">
              {subscription.tier} Usage
            </span>
            <span className="block text-xs font-semibold text-white">
              {subscription.limit - subscription.invoiceCount} Free Bills Left
            </span>
            <button 
              onClick={() => setActiveTab('billing')}
              className="mt-1 flex items-center gap-0.5 text-[10px] font-bold text-indigo-300 hover:text-indigo-200 transition-colors"
            >
              <span>{subscription.tier === 'Free' ? 'Upgrade to Pro' : 'Manage Plan'}</span>
              <Sparkles className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Metric 1 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full -mr-8 -mt-8 opacity-40 transition-all group-hover:scale-110"></div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Clients</span>
            <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-900">{totalCustomers}</span>
            <span className="text-slate-400 text-xs block mt-1">SME directory accounts</span>
          </div>
          <button 
            onClick={() => setActiveTab('customers')}
            className="mt-4 flex items-center gap-1 text-xs text-indigo-600 font-semibold hover:text-indigo-800 transition-colors"
          >
            <span>Configure CRM</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-bl-full -mr-8 -mt-8 opacity-40 transition-all group-hover:scale-110"></div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Revenue Cleared</span>
            <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-900">₹{totalRevenue.toLocaleString('en-IN')}</span>
            <span className="text-emerald-600 text-[11px] font-semibold flex items-center gap-0.5 mt-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Full compliance verified</span>
            </span>
          </div>
          <button 
            onClick={() => setActiveTab('payments')}
            className="mt-4 flex items-center gap-1 text-xs text-emerald-600 font-semibold hover:text-emerald-800 transition-colors"
          >
            <span>View Ledger Logs</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50 rounded-bl-full -mr-8 -mt-8 opacity-40 transition-all group-hover:scale-110"></div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Outstanding Dues</span>
            <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-900">₹{outstandingDues.toLocaleString('en-IN')}</span>
            <span className="text-amber-600 text-[11px] font-semibold flex items-center gap-0.5 mt-1">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>{pendingInvoices.length} invoices waiting dues</span>
            </span>
          </div>
          <button 
            onClick={() => setActiveTab('followups')}
            className="mt-4 flex items-center gap-1 text-xs text-amber-600 font-semibold hover:text-amber-800 transition-colors"
          >
            <span>Open Reminders Unit</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Metric 4 */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-violet-50 rounded-bl-full -mr-8 -mt-8 opacity-40 transition-all group-hover:scale-110"></div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Estimates</span>
            <div className="w-10 h-10 bg-violet-50 text-violet-600 rounded-xl flex items-center justify-center">
              <FileCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-3xl font-extrabold text-slate-900">{quotationsVolume}</span>
            <span className="text-slate-400 text-xs block mt-1">Quotations & Drafts</span>
          </div>
          <button 
            onClick={() => setActiveTab('invoices')}
            className="mt-4 flex items-center gap-1 text-xs text-violet-600 font-semibold hover:text-violet-800 transition-colors"
          >
            <span>Convert to Invoice</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Analytics Graph & Quick Actions Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recharts Analytics Graphic */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Monthly Billing Performance</h3>
              <p className="text-xs text-slate-400">Comparison of total billing vs cash actually collected in INR</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-slate-600">Financial Year 2026-27</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradientSales" cx="0" cy="0" r="1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gradientCollected" cx="0" cy="0" r="1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip 
                  contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  labelStyle={{ fontWeight: 'bold', color: '#94a3b8' }}
                />
                <Area name="Billed Amount" type="monotone" dataKey="sales" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#gradientSales)" />
                <Area name="Collected Cash" type="monotone" dataKey="collected" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#gradientCollected)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex gap-6 justify-center text-xs mt-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-indigo-500 rounded-full"></span>
              <span className="text-slate-600 font-medium">Billed GST Invoice Vol.</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-emerald-500 rounded-full"></span>
              <span className="text-slate-600 font-medium">Actual Cash Cleared</span>
            </div>
          </div>
        </div>

        {/* Quick Actions & Recent Overdue Action Center */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Overdue Follow-up Center</h3>
            <p className="text-xs text-slate-400 mb-5">These accounts have crossed their credit timelines</p>

            {overdueInvoices.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl my-4">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <span className="block text-xs font-bold text-slate-700">All perfect!</span>
                <span className="text-[11px] text-slate-400">Zero active debtors currently overdue.</span>
              </div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {overdueInvoices.map(inv => (
                  <div key={inv.id} className="p-3 bg-rose-50/50 border border-rose-100 rounded-xl flex items-center justify-between gap-2.5">
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-slate-900 truncate">{inv.customerName}</span>
                      <span className="block text-[10px] text-slate-400 uppercase font-mono">{inv.invoiceNumber} • Due {inv.dueDate}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="block text-xs font-extrabold text-rose-600 font-mono">₹{inv.grandTotal.toLocaleString('en-IN')}</span>
                      <button 
                        onClick={() => setActiveTab('followups')}
                        className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 justify-end"
                      >
                        <span>Remind</span>
                        <ArrowUpRight className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            <span className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">SME Quick Actions</span>
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => {
                  if (setSelectedInvoiceId) setSelectedInvoiceId(null);
                  setActiveTab('invoices');
                }} 
                className="p-3 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 hover:border-indigo-200 text-indigo-700 rounded-xl text-center text-xs font-bold transition-all flex flex-col items-center gap-1"
              >
                <FileCheck className="w-4 h-4" />
                <span>+ Create Bill</span>
              </button>
              <button 
                onClick={() => setActiveTab('customers')} 
                className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-center text-xs font-bold transition-all flex flex-col items-center gap-1 text-slate-700"
              >
                <Users className="w-4 h-4" />
                <span>+ Add Client</span>
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
