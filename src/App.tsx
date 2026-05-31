import React, { useState } from 'react';
import { SaaSProvider, useSaaS } from './context/SaaSContext';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';
import { Customers } from './components/Customers';
import { Invoices } from './components/Invoices';
import { Payments } from './components/Payments';
import { FollowUps } from './components/FollowUps';
import { Settings } from './components/Settings';
import { Billing } from './components/Billing';
import { 
  FileText, Users, CreditCard, MessageSquare, Settings as SettingsIcon, 
  Sparkles, TrendingUp, LogOut, Menu, X, Landmark, ShieldCheck, HelpCircle,
  Clock, AlertTriangle, CheckCircle, RefreshCw
} from 'lucide-react';

const SidebarLink: React.FC<{
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}> = ({ icon, label, active, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
        active 
          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-150Translate' 
          : 'text-slate-505 hover:bg-slate-100 text-slate-600 hover:text-slate-905'
      }`}
    >
      <span className="shrink-0">{icon}</span>
      <span>{label}</span>
    </button>
  );
};

const WorkspaceContainer: React.FC = () => {
  const { logout, businessProfile, subscription, resetToMock } = useSaaS();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);

  // Router matching
  const renderActiveTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} setSelectedInvoiceId={setSelectedInvoiceId} />;
      case 'customers':
        return <Customers />;
      case 'invoices':
        return <Invoices activeInvoiceId={selectedInvoiceId} setActiveInvoiceId={setSelectedInvoiceId} />;
      case 'payments':
        return <Payments />;
      case 'followups':
        return <FollowUps />;
      case 'settings':
        return <Settings />;
      case 'billing':
        return <Billing />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Overview Dashboard', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'customers', label: 'Client CRM Directory', icon: <Users className="w-4 h-4" /> },
    { id: 'invoices', label: 'Invoices & Quotations', icon: <FileText className="w-4 h-4" /> },
    { id: 'payments', label: 'Payments Ledger', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'followups', label: 'Overdue Reminders', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'settings', label: 'Company Profile & GST', icon: <SettingsIcon className="w-4 h-4" /> },
    { id: 'billing', label: 'SaaS Plans & Billing', icon: <Sparkles className="w-4 h-4 text-emerald-500 fill-emerald-50 hover:fill-indigo-100" /> }
  ];

  return (
    <div id="saas-main-layout" className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* Top Mobile Navbar */}
      <header className="bg-white border-b border-slate-200 shadow-sm h-16 flex items-center justify-between px-4 sticky top-0 z-40 lg:hidden">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-xs uppercase text-slate-900 tracking-wider">BillFlow Workspace</span>
            <span className="block text-[8px] text-slate-400 font-bold -mt-0.5">GST INVOICING CORE</span>
          </div>
        </div>
        
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-1 px-2 border border-slate-200 bg-slate-50 text-slate-800 rounded-lg"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      <div className="flex-grow flex relative">
        
        {/* Desktop Sidebar Panel */}
        <aside className="w-68 bg-white border-r border-slate-202 shrink-0 py-6 px-4 hidden lg:flex lg:flex-col justify-between sticky top-0 h-screen overflow-y-auto no-print">
          <div className="space-y-6">
            
            {/* Branded Title */}
            <div className="flex items-center gap-3 px-2">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow shadow-indigo-100">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-base text-slate-900 tracking-tight block">BillFlow Suite</span>
                <span className="text-[9px] text-slate-400 block -mt-1 font-semibold uppercase tracking-wider">SME Invoicing CRM</span>
              </div>
            </div>

            {/* Subscriptions badge capsule */}
            <div className="mx-2 p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl flex items-center justify-between gap-2.5">
              <div>
                <div className="flex items-center gap-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Workspace Level</span>
                </div>
                <span className="text-xs font-bold text-indigo-950 uppercase">{subscription.tier} Plan</span>
              </div>
              <button 
                onClick={() => setActiveTab('billing')}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold px-2 py-1 rounded-lg"
              >
                Manage
              </button>
            </div>

            {/* Sidebar list items */}
            <nav className="space-y-1.5 pt-2">
              {navItems.map(item => (
                <SidebarLink 
                  key={item.id}
                  icon={item.icon}
                  label={item.label}
                  active={activeTab === item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                />
              ))}
            </nav>
          </div>

          {/* Sidebar Footer context: Session and sandbox reset */}
          <div className="border-t border-slate-100 pt-4 space-y-4">
            <div className="flex items-center gap-2 px-2">
              <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center uppercase">
                {businessProfile.ownerName?.charAt(0) || 'O'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{businessProfile.ownerName || 'Rajesh Kumar'}</p>
                <p className="text-[9px] text-slate-400 truncate">{businessProfile.email || 'billing@acme.com'}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center text-[10px] font-bold">
              <button 
                onClick={resetToMock}
                className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-500 rounded-lg border border-slate-200"
                title="Wipe current edits and reload demo seed data"
              >
                Reload Demo
              </button>
              <button 
                onClick={logout}
                className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-lg flex items-center justify-center gap-1"
                title="Secure logout session"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Menu Slide-Over */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden no-print animate-fade-in">
            {/* Backdrop */}
            <div 
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            ></div>
            
            {/* Menu body */}
            <div className="relative w-64 max-w-xs bg-white h-full p-5 flex flex-col justify-between shadow-2xl z-10">
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-2 border-b border-slate-150">
                  <span className="font-bold text-xs uppercase tracking-wider text-slate-950">Menu Navigation</span>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="p-1 text-slate-500">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="space-y-1.5">
                  {navItems.map(item => (
                    <SidebarLink 
                      key={item.id}
                      icon={item.icon}
                      label={item.label}
                      active={activeTab === item.id}
                      onClick={() => {
                        setActiveTab(item.id);
                        setIsMobileMenuOpen(false);
                      }}
                    />
                  ))}
                </nav>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-4">
                <button 
                  onClick={resetToMock}
                  className="w-full bg-slate-100 py-2 rounded-xl text-xs font-bold text-slate-650 text-slate-600 transition-colors uppercase tracking-wider"
                >
                  Reset Seeds
                </button>
                <button 
                  onClick={logout}
                  className="w-full bg-rose-50 hover:bg-rose-100 hover:text-rose-800 text-rose-700 py-2 rounded-xl text-xs font-bold transition-colors uppercase tracking-wider flex items-center justify-center gap-1.5"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out Portal</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Core Screen Working Section (Main Viewport) */}
        <main className="flex-grow p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full transition-all duration-300">
          
          {/* Top compliance banner/watermark inside Workspace */}
          <div className="mb-6 flex justify-between items-center text-xs text-slate-400 no-print flex-col sm:flex-row gap-2">
            <div className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Workspace Portal: <strong className="text-slate-800">{businessProfile.companyName}</strong> [GSTIN: <span className="font-mono">{businessProfile.gstin || 'None Added'}</span>]</span>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="scale-95 bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 border border-indigo-100 rounded">
                Plan Limit: {subscription.invoiceCount} / {subscription.limit} bills used
              </span>
              <span className="hidden sm:inline text-slate-300">|</span>
              <span className="hover:underline cursor-pointer">GST Regulations Rule 46</span>
            </div>
          </div>

          {/* Tab injection wrapper */}
          {renderActiveTabContent()}

        </main>

      </div>
    </div>
  );
};

const AuthGate: React.FC = () => {
  const { isLoggedIn } = useSaaS();
  return isLoggedIn ? <WorkspaceContainer /> : <LandingPage />;
};

export default function App() {
  return (
    <SaaSProvider>
      <AuthGate />
    </SaaSProvider>
  );
}
