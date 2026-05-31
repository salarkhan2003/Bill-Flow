import React, { useState } from 'react';
import { useSaaS } from '../context/SaaSContext';
import { 
  Sparkles, CheckCircle, Zap, ShieldCheck, HeartHandshake, CreditCard, 
  UserPlus, Check, ChevronRight, Gift, Coins, Building2, Terminal, Plus
} from 'lucide-react';

export const Billing: React.FC = () => {
  const { subscription, upgradeSubscription } = useSaaS();
  const [activeTier, setActiveTier] = useState(subscription.tier);
  const [successMsg, setSuccessMsg] = useState('');

  const handleUpgrade = (tier: 'Free' | 'Pro' | 'Enterprise') => {
    upgradeSubscription(tier);
    setActiveTier(tier);
    setSuccessMsg(`Congratulations! Your workspace has been updated to the ${tier} Tier. Relevant feature properties and invoice credit limits are unlocked.`);
    setTimeout(() => {
      setSuccessMsg('');
    }, 5000);
  };

  // Staff lists (simulated)
  const currentStaff = [
    { name: "Rajesh Kumar", role: "SME Owner / Administrator", privileges: "Full Root Access", status: "Active" },
    { name: "Ananya Sen", role: "Accounts Receivable Officer", privileges: "Ledger Compilation Only", status: "Active" },
    { name: "Simulated Agent", role: "Sales Executive Console", privileges: "Quotation drafts only", status: "Inactive (Pro Unlocks)" }
  ];

  return (
    <div id="billing-tab" className="space-y-6 animate-fade-in uppercase-no">
      
      {/* Header */}
      <div id="billing-tab-header">
        <h2 className="text-xl font-bold tracking-tight text-slate-900">Freemium Limits & Billing Packages</h2>
        <p className="text-xs text-slate-400">Scale your trade volumes seamlessly. Monitor monthly invoice counts or switch to premium business packages.</p>
      </div>

      {successMsg && (
        <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-800 text-xs font-bold flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-amber-500 animate-spin" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Active usage and staff logs */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Usage index card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-widest">Active Invoice Allotment</span>
            
            <div className="flex justify-between items-baseline">
              <span className="text-3xl font-extrabold text-slate-905">{subscription.invoiceCount}</span>
              <span className="text-slate-400 text-xs">/ {subscription.tier === 'Free' ? '5 bills monthly' : subscription.tier === 'Pro' ? '100 bills' : 'Unlimited'}</span>
            </div>

            {/* Simple progress bar */}
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div 
                className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, (subscription.invoiceCount / subscription.limit) * 100)}%` }}
              ></div>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed font-semibold">
              Currently running under the <strong className="text-indigo-600 uppercase">{subscription.tier} Plan</strong>.
              {subscription.tier === 'Free' ? ' You are restricted to 5 invoices per billing cycle. Upgrade to avoid transactional disruption.' : ' Your account capacity is highly unlocked.'}
            </p>
          </div>

          {/* SaaS features: Simulated staff accounts */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
              <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-widest">Workspace Staff Consoles</span>
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${subscription.tier !== 'Free' ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-50 text-slate-400'}`}>
                {subscription.tier !== 'Free' ? 'Pro Activated' : 'PRO REQUIRED'}
              </span>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              Define multiple employee accounts to delegate quotation drafts or payment ledger logs. Enterprise tier supports unlimited audit sub-consoles.
            </p>

            <div className="space-y-2.5 pt-1.5">
              {currentStaff.map((st, idx) => (
                <div key={idx} className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center text-xs">
                  <div>
                    <span className="block font-bold text-slate-900">{st.name}</span>
                    <span className="block text-[9px] text-slate-400 font-medium">{st.role} • {st.privileges}</span>
                  </div>
                  
                  {st.status.includes('Pro') ? (
                    <span className="text-[8px] uppercase bg-amber-50 text-amber-700 font-bold px-1 py-0.5 rounded border border-amber-100">
                      Feature locked
                    </span>
                  ) : (
                    <span className="text-[8px] uppercase bg-emerald-50 text-emerald-800 font-bold px-1 py-0.5 rounded border border-emerald-100 font-medium">
                      {st.status}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {subscription.tier === 'Free' && (
              <button 
                onClick={() => handleUpgrade('Pro')}
                className="w-full bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 border border-transparent hover:border-indigo-150 text-slate-600 rounded-xl py-2 text-xs font-bold transition-all flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Configure Multi-staff access (Upgrade Pro)</span>
              </button>
            )}
          </div>

        </div>

        {/* Right Side: Subscription Tiers Table */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <span className="text-[10px] uppercase font-bold text-indigo-600 tracking-wider">FREEMIUM MATRICES</span>
            <h3 className="text-base font-bold text-slate-950 mt-1">Inter-Tier Comparative Table</h3>
            <p className="text-xs text-slate-405">Review available capabilities, credit triggers, and automatic chase rules across our business tiers.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            
            {/* Starter Plan block */}
            <div className={`p-4 border rounded-2xl relative flex flex-col justify-between ${activeTier === 'Free' ? 'border-2 border-indigo-600 bg-indigo-50/10' : 'border-slate-200 bg-white'}`}>
              <div>
                <span className="text-[9px] font-extrabold uppercase bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full tracking-wider inline-block">Free Starter</span>
                
                <div className="my-3">
                  <span className="text-2xl font-extrabold text-slate-900">₹0</span>
                  <span className="text-[10px] text-slate-400 font-medium"> / Month</span>
                </div>

                <ul className="space-y-2 text-[11px] text-slate-500 font-medium border-t border-slate-100 pt-3">
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>5 Invoices / Month Limit</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Full CRM Access</span>
                  </li>
                  <li className="flex items-center gap-2 text-slate-400 line-through">
                    <span>Automated reminders</span>
                  </li>
                </ul>
              </div>

              <button 
                onClick={() => handleUpgrade('Free')}
                disabled={activeTier === 'Free'}
                className="w-full bg-slate-50 border border-slate-200 disabled:opacity-50 text-slate-600 text-[10px] font-bold rounded-lg py-1.5 transition-colors mt-6 uppercase"
              >
                {activeTier === 'Free' ? 'Current Tier' : 'Choose Starter'}
              </button>
            </div>

            {/* Growth Pro Plan block */}
            <div className={`p-4 border rounded-2xl relative flex flex-col justify-between ${activeTier === 'Pro' ? 'border-2 border-indigo-600 bg-indigo-50/10 shadow-lg shadow-indigo-100' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
              <div>
                <div className="flex justify-between items-center flex-wrap gap-1">
                  <span className="text-[9px] font-extrabold uppercase bg-indigo-600 text-white px-2 py-0.5 rounded-full tracking-wider inline-block">Growth Pro</span>
                  <span className="text-[8px] bg-amber-400 text-slate-900 font-bold px-1 py-0.5 rounded uppercase font-semibold">Recommended</span>
                </div>
                
                <div className="my-3">
                  <span className="text-2xl font-extrabold text-slate-900">₹1,499</span>
                  <span className="text-[10px] text-slate-400 font-medium"> / Month</span>
                </div>

                <ul className="space-y-2 text-[11px] text-slate-600 font-medium border-t border-slate-100 pt-3">
                  <li className="flex items-center gap-2 text-indigo-950 font-semibold">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>100 Invoices / Month</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Multi-staff Subaccounts</span>
                  </li>
                  <li className="flex items-center gap-2 text-indigo-950 font-semibold">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>WhatsApp Campaign Log</span>
                  </li>
                </ul>
              </div>

              <button 
                onClick={() => handleUpgrade('Pro')}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] font-bold rounded-lg py-1.5 transition-colors mt-6 uppercase shadow-md shadow-indigo-100"
              >
                {activeTier === 'Pro' ? 'Active Pro Tier' : 'Upgrade Pro Tier'}
              </button>
            </div>

            {/* Enterprise Plan block */}
            <div className={`p-4 border rounded-2xl relative flex flex-col justify-between ${activeTier === 'Enterprise' ? 'border-2 border-indigo-600 bg-indigo-50/10' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
              <div>
                <span className="text-[9px] font-extrabold uppercase bg-slate-900 text-white px-2 py-0.5 rounded-full tracking-wider inline-block">Enterprise</span>
                
                <div className="my-3">
                  <span className="text-2xl font-extrabold text-slate-900">₹3,999</span>
                  <span className="text-[10px] text-slate-400 font-medium"> / Month</span>
                </div>

                <ul className="space-y-2 text-[11px] text-slate-500 font-medium border-t border-slate-100 pt-3">
                  <li className="flex items-center gap-2 text-indigo-950 font-semibold">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Unlimited Invoices</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Dedicated DB Instance</span>
                  </li>
                  <li className="flex items-center gap-2 text-indigo-950 font-semibold">
                    <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>Custom API Gateway</span>
                  </li>
                </ul>
              </div>

              <button 
                onClick={() => handleUpgrade('Enterprise')}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold rounded-lg py-1.5 transition-colors mt-6 uppercase"
              >
                {activeTier === 'Enterprise' ? 'Active Enterprise' : 'Select Enterprise'}
              </button>
            </div>

          </div>

          {/* Secure processing badges footer */}
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-[11px] text-slate-500 leading-relaxed flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <span className="font-semibold text-slate-650 flex items-center gap-1">
              <Gift className="w-4 h-4 text-amber-500" />
              <span>SaaS Trial Onboarding Bonus: Any premium upgrades include a 14-day zero-risk trial period.</span>
            </span>
            <span className="text-[10px] font-bold uppercase text-indigo-650 tracking-wider border border-indigo-100 bg-indigo-50 px-2 py-0.5 rounded shrink-0">Billed securely in INR</span>
          </div>

        </div>

      </div>

    </div>
  );
};
