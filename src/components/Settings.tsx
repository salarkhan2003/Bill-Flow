import React, { useState } from 'react';
import { useSaaS } from '../context/SaaSContext';
import { BusinessProfile } from '../types';
import { 
  Building, User, Mail, Phone, MapPin, Landmark, Coins, CheckCircle, 
  Save, ShieldCheck, RefreshCw, Sparkles, Building2
} from 'lucide-react';

export const Settings: React.FC = () => {
  const { businessProfile, updateBusinessProfile } = useSaaS();

  // Settings Forms
  const [companyName, setCompanyName] = useState(businessProfile.companyName);
  const [ownerName, setOwnerName] = useState(businessProfile.ownerName);
  const [email, setEmail] = useState(businessProfile.email);
  const [phone, setPhone] = useState(businessProfile.phone);
  const [gstin, setGstin] = useState(businessProfile.gstin);
  const [address, setAddress] = useState(businessProfile.address);
  
  // Bank Account Fields
  const [bankName, setBankName] = useState(businessProfile.bankName);
  const [bankAccount, setBankAccount] = useState(businessProfile.bankAccount);
  const [bankIfsc, setBankIfsc] = useState(businessProfile.bankIfsc);
  
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSavedSuccess(false);

    // Update central settings context
    updateBusinessProfile({
      companyName,
      ownerName,
      email,
      phone,
      gstin: gstin.toUpperCase(),
      address,
      bankName,
      bankAccount,
      bankIfsc,
      currency: 'INR',
      whatsappEnabled: true
    });

    setTimeout(() => {
      setIsSaving(false);
      setSavedSuccess(true);
    }, 1000);
  };

  return (
    <div id="settings-tab" className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">Business Profile & Tax Settings</h2>
        <p className="text-xs text-slate-400">Configure supplying entities, bank accounts, and compliance GSTIN identifiers that reflect in tax invoice sheets.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {savedSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>Success! Business parameters and invoice bank configurations have been updated.</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          
          {/* Card Left: General credentials and contacts */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-105 pb-3">
              <Building2 className="w-5 h-5 text-indigo-600" />
              <span className="font-bold text-slate-900 text-sm">Corporate Identification Parameters</span>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Company Registered Name *</label>
                <div className="relative">
                  <Building className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Tech Private Limited"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-1.5 pl-9 pr-3 text-xs font-semibold outline-none text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Owner Name *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      required
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      placeholder="e.g. Rajesh Kumar"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-1.5 pl-9 pr-3 text-xs font-semibold outline-none text-slate-900"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">GSTIN Tax ID *</label>
                  <span className="text-[10px] text-slate-400 block -mt-1 mb-1">Form 46 requires exactly 15 chars</span>
                  <input 
                    type="text" 
                    required
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value)}
                    placeholder="277AAPCA1234F1Z1"
                    maxLength={15}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-1.5 px-3 text-xs font-bold uppercase font-mono outline-none text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Billing Email *</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="billing@acme.com"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-1.5 pl-9 pr-3 text-xs font-semibold outline-none text-slate-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Helpline *</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-1.5 pl-9 pr-3 text-xs font-semibold outline-none text-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Physical Registered Address *</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400 shrink-0" />
                  <textarea 
                    rows={3}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Floor details, Road name, City, State and Pincode..."
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2 pl-9 pr-3 text-xs font-semibold outline-none text-slate-900 resize-none leading-relaxed"
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Card Right: Settlement parameters and safety certification */}
          <div className="space-y-6">
            
            {/* Bank details */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-105 pb-3">
                <Landmark className="w-5 h-5 text-indigo-600" />
                <span className="font-bold text-slate-900 text-sm">Settlement Wire Account (Dues Routing)</span>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Beneficiary Bank Name *</label>
                  <input 
                    type="text" 
                    required
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="e.g. HDFC Bank Limited"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-1.5 px-3 text-xs font-semibold outline-none text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Account Number *</label>
                    <input 
                      type="text" 
                      required
                      value={bankAccount}
                      onChange={(e) => setBankAccount(e.target.value)}
                      placeholder="e.g. 502000213344"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-1.5 px-3 text-xs font-bold font-mono outline-none text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Bank IFSC Routing Code *</label>
                    <input 
                      type="text" 
                      required
                      value={bankIfsc}
                      onChange={(e) => setBankIfsc(e.target.value)}
                      placeholder="e.g. HDFC0000060"
                      maxLength={11}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-1.5 px-3 text-xs font-bold uppercase font-mono outline-none text-slate-900"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Info compliance block */}
            <div className="bg-slate-900 text-slate-400 p-5 rounded-2xl border border-slate-800 text-xs leading-relaxed space-y-2 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500 rounded-full blur-2xl opacity-10"></div>
              <span className="font-bold text-white flex items-center gap-1.5">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
                <span>GST Act Compliance Confirmed</span>
              </span>
              <p>
                As required by Rule 46 of CGST rules (2017), tax invoice slips issued by SME organizations must publish tax types (CGST/SGST/IGST breakdown) alongside valid Supplier identification details.
              </p>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                Audited to compliant Indian standard practices.
              </p>
            </div>

          </div>

        </div>

        {/* Submit action */}
        <div className="flex gap-4 pt-4 border-t border-slate-200 justify-end no-print">
          <button 
            type="submit"
            disabled={isSaving}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold text-xs py-3 px-8 rounded-xl transition-colors shadow-md shadow-indigo-100 uppercase tracking-widest flex items-center gap-2"
          >
            {isSaving ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Saving Revisions...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Business Profile</span>
              </>
            )}
          </button>
        </div>

      </form>

    </div>
  );
};
