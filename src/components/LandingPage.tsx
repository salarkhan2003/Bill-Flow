import React, { useState } from 'react';
import { useSaaS } from '../context/SaaSContext';
import { 
  FileText, Users, MessageSquare, TrendingUp, Check, Zap, ShieldCheck, 
  ArrowRight, Sparkles, AlertCircle, HelpCircle, Mail, Briefcase, Phone
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { login, resetToMock } = useSaaS();
  const [email, setEmail] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [error, setError] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);

  // States for active public AI Advisor console
  const [advisorQuery, setAdvisorQuery] = useState('');
  const [advisorResponse, setAdvisorResponse] = useState('');
  const [isAdvisorLoading, setIsAdvisorLoading] = useState(false);
  const [advisorError, setAdvisorError] = useState('');

  const handleAskAdvisor = async (customQuery?: string) => {
    const q = customQuery || advisorQuery;
    if (!q.trim()) return;
    
    setIsAdvisorLoading(true);
    setAdvisorError('');
    setAdvisorResponse('');
    
    try {
      const res = await fetch('/api/ai/advise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q })
      });
      const data = await res.json();
      if (res.ok) {
        setAdvisorResponse(data.response);
      } else {
        setAdvisorError(data.error || 'Failed to get counsel from BillFlow AI.');
      }
    } catch (err: any) {
      setAdvisorError('Connection issue. Ensure backend server is responsive.');
    } finally {
      setIsAdvisorLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter a valid email address');
      return;
    }
    if (isRegistering && !businessName.trim()) {
      setError('Please enter your business name');
      return;
    }
    login(email, isRegistering ? businessName : undefined);
  };

  return (
    <div id="landing-page-container" className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* SaaS Promotional Banner / Top Notch */}
      <div className="bg-slate-900 text-white py-2 px-4 text-center text-xs font-medium flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
        <span>Launch Special: Get 100 Free Pro Invoices when you register before June 15, 2026.</span>
      </div>

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-sm shadow-indigo-200">
              <FileText className="w-5.5 h-5.5" />
            </div>
            <div>
              <span className="font-sans font-bold text-lg md:text-xl text-slate-900 tracking-tight block">BillFlow <span className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-full font-semibold border border-indigo-100 ml-1">SaaS CRM</span></span>
              <span className="text-[10px] text-slate-400 block -mt-1 uppercase tracking-wider font-semibold">GST Invoicing Suite</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-slate-900 hidden md:block">Features</a>
            <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-slate-900 hidden md:block">Pricing</a>
            <button 
              onClick={() => {
                setIsRegistering(false);
                setError('');
                const el = document.getElementById('auth-card');
                el?.scrollIntoView({ behavior: 'smooth' });
              }} 
              className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
            >
              Sign In
            </button>
            <button 
              onClick={resetToMock}
              className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors"
            >
              Demo Sandbox
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        {/* Hero Section */}
        <div className="relative py-16 lg:py-24 overflow-hidden bg-gradient-to-b from-indigo-50/70 via-white to-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-12 items-center">
              
              {/* Product Pitch */}
              <div className="lg:col-span-7 flex flex-col justify-center">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-100/60 text-indigo-800 rounded-full text-xs font-semibold max-w-max mb-6">
                  <Zap className="w-3.5 h-3.5 text-indigo-600 fill-indigo-600" />
                  <span>The #1 GST Invoice Automation platform for SME owners</span>
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-sans font-bold text-slate-950 tracking-tight leading-tight">
                  Collect payments <br />
                  <span className="text-indigo-600 bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">3x faster</span> with automatic follow-ups.
                </h1>
                <p className="mt-4 text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
                  Generate professional, GST-ready quotations & invoices, track paid and pending ledger balances, and automate customer follow-ups via WhatsApp or Email from a single secure portal.
                </p>

                {/* Micro social proofs */}
                <div className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-200/80 pt-8 max-w-lg">
                  <div>
                    <span className="block text-2xl font-bold text-slate-900">₹45M+</span>
                    <span className="text-xs text-slate-500">Invoices Processed</span>
                  </div>
                  <div>
                    <span className="block text-2xl font-bold text-slate-900">12,000+</span>
                    <span className="text-xs text-slate-500">Auto Reminders Sent</span>
                  </div>
                  <div>
                    <span className="block text-2xl font-bold text-slate-900">99.4%</span>
                    <span className="text-xs text-slate-500">GST Filing Accuracy</span>
                  </div>
                </div>
              </div>

              {/* Login / Signup Gateway Widget */}
              <div className="lg:col-span-5">
                <div id="auth-card" className="bg-white rounded-3xl shadow-xl shadow-slate-200/80 border border-slate-200/60 p-6 sm:p-8 relative">
                  
                  {/* Badge */}
                  <div className="absolute -top-3 right-6 bg-emerald-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider shadow">
                    Instant Setup
                  </div>

                  <h3 className="text-xl font-bold text-slate-900">
                    {isRegistering ? 'Create your SaaS Account' : 'Welcome Back to BillFlow'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {isRegistering ? 'No credit card required. Start generating bills instantly.' : 'Enter your registered email address to access your sandbox.'}
                  </p>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    {error && (
                      <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                        <input 
                          type="email" 
                          required
                          value={email}
                          onChange={(e) => { setEmail(e.target.value); setError(''); }}
                          placeholder="owner@yourbusiness.com"
                          className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2.5 pl-10 pr-4 text-sm font-medium transition-colors outline-none text-slate-900"
                        />
                      </div>
                    </div>

                    {isRegistering && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Company Name</label>
                        <div className="relative">
                          <Briefcase className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                          <input 
                            type="text" 
                            required
                            value={businessName}
                            onChange={(e) => { setBusinessName(e.target.value); setError(''); }}
                            placeholder="e.g., Acme Solutions Private Limited"
                            className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl py-2.5 pl-10 pr-4 text-sm font-medium transition-colors outline-none text-slate-900"
                          />
                        </div>
                      </div>
                    )}

                    <button 
                      type="submit"
                      className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl py-3 text-sm font-semibold shadow-md shadow-indigo-100 transition-colors flex items-center justify-center gap-2"
                    >
                      <span>{isRegistering ? 'Activate Free Account' : 'Secure Login'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>

                  <div className="relative flex items-center justify-center my-5">
                    <div className="border-t border-slate-100 w-full"></div>
                    <span className="absolute bg-white px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">or sandbox access</span>
                  </div>

                  {/* Sandbox Instant Demo Login Button */}
                  <button 
                    onClick={resetToMock}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl py-3 text-sm font-semibold transition-colors flex items-center justify-center gap-2 shadow-md shadow-slate-900/10"
                  >
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Enter Live Demo Sandbox</span>
                  </button>
                  <p className="text-[11px] text-center text-slate-400 mt-2">
                    Preloaded with 4 customers, 5 GST invoices/quotes, ledger transactions, and follow-up templates.
                  </p>

                  <div className="mt-5 pt-4 border-t border-slate-100 text-center text-xs">
                    {isRegistering ? (
                      <span className="text-slate-500">Already registered? <button onClick={() => { setIsRegistering(false); setError(''); }} className="text-indigo-600 font-semibold hover:underline">Sign In Now</button></span>
                    ) : (
                      <span className="text-slate-500">Don't have an account yet? <button onClick={() => { setIsRegistering(true); setError(''); }} className="text-indigo-600 font-semibold hover:underline">Register Your Business</button></span>
                    )}
                  </div>

                </div>
              </div>

            </div>
          </div>
        </div>

        {/* Features Bento Grid */}
        <section id="features" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto">
              <h2 className="text-xs uppercase bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold px-3 py-1 rounded-full max-w-max mx-auto tracking-widest mb-3">CRM & INVOICES COMBINED</h2>
              <h3 className="text-3xl sm:text-4xl font-sans font-bold text-slate-950 tracking-tight">Everything a small business needs to collect dues faster</h3>
              <p className="mt-3 text-sm sm:text-base text-slate-500">No more chaotic WhatsApp groups, printed invoice booklets, excel sheets, or chasing overdue balances manually.</p>
            </div>

            <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Feature 1 */}
              <div id="feature-gst" className="bg-slate-50 border border-slate-200/60 hover:border-slate-300 p-6 rounded-2xl transition-all hover:shadow-lg hover:shadow-slate-100/50">
                <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center mb-5">
                  <FileText className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-bold text-slate-900">GST-Ready Billing</h4>
                <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Generate professional commercial tax invoices or estimates. Specify custom item rates, quantities, and GST rates (5%, 12%, 18%, 28%). Auto-split SGST/CGST for local bills and IGST for out-of-state entities.
                </p>
              </div>

              {/* Feature 2 */}
              <div id="feature-crm" className="bg-slate-50 border border-slate-200/60 hover:border-slate-300 p-6 rounded-2xl transition-all hover:shadow-lg hover:shadow-slate-100/50">
                <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center mb-5">
                  <Users className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-bold text-slate-900">Customer CRM Directory</h4>
                <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Log customer profile details, business addresses, specific notes, and associated GSTIN records. Check complete commercial ledger histories and payment habits for individual buyers.
                </p>
              </div>

              {/* Feature 3 */}
              <div id="feature-whatsapp" className="bg-slate-50 border border-slate-200/60 hover:border-slate-300 p-6 rounded-2xl transition-all hover:shadow-lg hover:shadow-slate-100/50">
                <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center mb-5">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-bold text-slate-900">Follow-up Reminders</h4>
                <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Never forget an unpaid bill. Automatically track overdue milestones and prepare customized WhatsApp messages or email reminder copy with clear amount, due dates, and your bank details.
                </p>
              </div>

              {/* Feature 4 */}
              <div id="feature-metrics" className="bg-slate-50 border border-slate-200/60 hover:border-slate-300 p-6 rounded-2xl transition-all hover:shadow-lg hover:shadow-slate-100/50">
                <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center mb-5">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <h4 className="text-lg font-bold text-slate-900">Interactive Metrics Analytics</h4>
                <p className="mt-2 text-xs sm:text-sm text-slate-500 leading-relaxed">
                  Keep tabs on your business health with interactive analytics. Visualize outstanding payments, monthly income metrics, conversion quotes, and log paid receipts on the fly.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Public AI GST & Billing Advisor Section */}
        <section id="ai-advisor" className="py-20 bg-slate-900 text-white relative overflow-hidden border-t border-slate-800">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl"></div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="grid lg:grid-cols-12 gap-12 items-center">
              
              {/* Left Column Description */}
              <div className="lg:col-span-5 space-y-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 text-indigo-400 rounded-full text-xs font-semibold border border-indigo-500/20">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Real-Time Intelligence Enabled</span>
                </div>
                
                <h3 className="text-3xl sm:text-4xl font-sans font-extrabold tracking-tight">
                  Public Interactive <br />
                  <span className="bg-gradient-to-r from-indigo-400 via-amber-200 to-emerald-400 bg-clip-text text-transparent">AI GST Advisor & Planner</span>
                </h3>
                
                <p className="text-sm text-slate-400 leading-relaxed max-w-md">
                  Have a question about standard tax brackets, CGST vs. IGST requirements, HSN/SAC codes, or billing compliance under Code 46? Ask our AI instant consultant directly.
                </p>

                {/* Benefits lists */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-3 text-xs text-slate-300">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Instant accurate SAC & HSN codes suggestion</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-300">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Polite follow-up copy generator matching any tone</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-300">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Up-to-date with 2026 tax standards & limits</span>
                  </div>
                </div>
              </div>

              {/* Right Column Conversation box */}
              <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-indigo-950/20 relative">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse"></div>
                    <span className="text-xs font-mono font-bold tracking-wider text-slate-400 uppercase">Gateway status: gemini-3.5-flash operational</span>
                  </div>
                  <HelpCircle className="w-4 h-4 text-slate-600" />
                </div>

                {/* Common Suggestion Chips */}
                <div className="space-y-2 mb-4">
                  <span className="block text-[10px] uppercase font-bold text-slate-500 tracking-wider">Common Advisor Enquiries:</span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'What is standard GST for Software Consulting?',
                      'Explain Rule 46 CGST invoices guidelines',
                      'Write a polite 5-day overdue balance alert copy',
                      'SAC code for logistics and delivery'
                    ].map((pill, idx) => (
                      <button 
                        key={idx}
                        onClick={() => {
                          setAdvisorQuery(pill);
                          handleAskAdvisor(pill);
                        }}
                        disabled={isAdvisorLoading}
                        className="text-[11px] bg-slate-950 border border-slate-850 hover:border-indigo-500 text-slate-300 hover:text-white px-2.5 py-1.5 rounded-xl transition-all cursor-pointer font-medium"
                      >
                        {pill}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Input Text Form */}
                <div className="space-y-3">
                  <div className="relative">
                    <textarea 
                      rows={2}
                      value={advisorQuery}
                      onChange={(e) => setAdvisorQuery(e.target.value)}
                      placeholder="Ask our GST Advisor about rules, rates, HSN lookup, or commercial letter drafting..."
                      className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:bg-slate-900/50 rounded-xl p-3 text-xs outline-none text-slate-200 transition-colors placeholder:text-slate-600 resize-none"
                    />
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-500">Replies are powered securely by Google Gemini API.</span>
                    
                    <button 
                      onClick={() => handleAskAdvisor()}
                      disabled={isAdvisorLoading || !advisorQuery.trim()}
                      className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs py-2 px-5 rounded-xl transition-colors shrink-0 flex items-center gap-1.5 uppercase tracking-widest cursor-pointer"
                    >
                      {isAdvisorLoading ? 'Analyzing...' : 'Query AI'}
                    </button>
                  </div>
                </div>

                {/* Answers Showcase Panel */}
                {(isAdvisorLoading || advisorResponse || advisorError) && (
                  <div className="mt-5 p-4 border border-slate-800 bg-slate-900/40 rounded-2xl animate-fade-in relative max-h-56 overflow-y-auto pr-1 text-xs">
                    {isAdvisorLoading && (
                      <div className="flex items-center gap-3 text-slate-400 py-3">
                        <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>
                        <span className="font-mono">Processing consultation. Scanning taxation directories...</span>
                      </div>
                    )}

                    {advisorError && (
                      <div className="text-rose-400 font-bold py-2">
                        ⚠ {advisorError}
                      </div>
                    )}

                    {advisorResponse && (
                      <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed font-sans whitespace-pre-line antialiased">
                        {advisorResponse}
                      </div>
                    )}
                  </div>
                )}

              </div>

            </div>
          </div>
        </section>

        {/* Pricing SaaS section */}
        <section id="pricing" className="py-20 bg-slate-50 border-t border-slate-200/60">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-indigo-600 uppercase font-bold text-xs tracking-wider">FREEMIUM MODEL</h2>
              <h3 className="text-3xl font-sans font-bold text-slate-900 tracking-tight mt-1">Simple, Fair, Transparent Pricing</h3>
              <p className="text-slate-500 text-sm mt-3">Start free, upgrade as your trade expands. No lock-in, cancel anytime.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              
              {/* Free Tier */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 relative flex flex-col justify-between shadow-sm">
                <div>
                  <span className="text-xs bg-slate-100 text-slate-600 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider block max-w-max mb-4">Starter Pack</span>
                  <h4 className="text-2xl font-bold text-slate-900">Freemium Plan</h4>
                  <p className="text-xs text-slate-400 mt-1">Great for micro-retailers & freelancers beginning their operations.</p>
                  
                  <div className="my-6">
                    <span className="text-4xl font-extrabold text-slate-900">₹0</span>
                    <span className="text-slate-500 text-sm"> / month, forever</span>
                  </div>

                  <ul className="space-y-3.5 border-t border-slate-100 pt-6">
                    <li className="flex items-center gap-2.5 text-xs text-slate-600">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Create up to <strong>5 Invoices / month</strong></span>
                    </li>
                    <li className="flex items-center gap-2.5 text-xs text-slate-600">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Full Customers CRM Database</span>
                    </li>
                    <li className="flex items-center gap-2.5 text-xs text-slate-600">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Standard GST-Ready Invoicing</span>
                    </li>
                    <li className="flex items-center gap-2.5 text-xs text-slate-400 line-through">
                      <Zap className="w-4 h-4 text-slate-300 shrink-0" />
                      <span>Unlimited Quotes & Invoices</span>
                    </li>
                    <li className="flex items-center gap-2.5 text-xs text-slate-400 line-through">
                      <Zap className="w-4 h-4 text-slate-300 shrink-0" />
                      <span>Automated WhatsApp Reminders</span>
                    </li>
                  </ul>
                </div>

                <button 
                  onClick={resetToMock} 
                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-xl py-2.5 text-xs font-semibold tracking-wider transition-colors mt-8 uppercase"
                >
                  Current Plan / Trial Session
                </button>
              </div>

              {/* Pro Tier */}
              <div className="bg-white border-2 border-indigo-600 rounded-3xl p-6 relative flex flex-col justify-between shadow-xl shadow-indigo-100">
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest whitespace-nowrap shadow-md">
                  Most Popular for Growth
                </div>
                <div>
                  <span className="text-xs bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider block max-w-max mb-4">Growth Partner</span>
                  <h4 className="text-2xl font-bold text-slate-900">Growth Pro</h4>
                  <p className="text-xs text-slate-400 mt-1">Best suited to fast-scaling service shops, agencies, and SMEs.</p>
                  
                  <div className="my-6">
                    <span className="text-4xl font-extrabold text-slate-900">₹1,499</span>
                    <span className="text-slate-500 text-sm"> / month</span>
                  </div>

                  <ul className="space-y-3.5 border-t border-slate-100 pt-6">
                    <li className="flex items-center gap-2.5 text-xs text-slate-600 font-semibold text-indigo-950">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Up to <strong>100 Invoices / month</strong></span>
                    </li>
                    <li className="flex items-center gap-2.5 text-xs text-slate-600">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Premium Company GST Branding</span>
                    </li>
                    <li className="flex items-center gap-2.5 text-xs text-slate-600 font-semibold text-indigo-950 flex-wrap">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Automated WhatsApp Follow-ups</span>
                    </li>
                    <li className="flex items-center gap-2.5 text-xs text-slate-600">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Convert Estimates to Bills in 1-Click</span>
                    </li>
                    <li className="flex items-center gap-2.5 text-xs text-slate-600">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Ledger Payment Excel Exporting</span>
                    </li>
                  </ul>
                </div>

                <button 
                  onClick={() => {
                    setIsRegistering(true);
                    const el = document.getElementById('auth-card');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }} 
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2.5 text-xs font-semibold tracking-wider transition-colors mt-8 uppercase shadow-md shadow-indigo-100"
                >
                  Start 14-Day Free Pro Trial
                </button>
              </div>

              {/* Enterprise Tier */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 relative flex flex-col justify-between shadow-sm">
                <div>
                  <span className="text-xs bg-slate-100 text-slate-600 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider block max-w-max mb-4">Enterprise Pack</span>
                  <h4 className="text-2xl font-bold text-slate-900">Enterprise</h4>
                  <p className="text-xs text-slate-400 mt-1">For multi-branch establishments seeking bespoke integrations.</p>
                  
                  <div className="my-6">
                    <span className="text-4xl font-extrabold text-slate-900">₹3,999</span>
                    <span className="text-slate-500 text-sm"> / month</span>
                  </div>

                  <ul className="space-y-3.5 border-t border-slate-100 pt-6">
                    <li className="flex items-center gap-2.5 text-xs text-slate-600">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span><strong>Unlimited</strong> Invoices & Quotations</span>
                    </li>
                    <li className="flex items-center gap-3.5 text-xs text-slate-600">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Multiple Staff Sub-Accounts</span>
                    </li>
                    <li className="flex items-center gap-2.5 text-xs text-slate-600 text-indigo-950 font-semibold">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Custom API & Webhooks</span>
                    </li>
                    <li className="flex items-center gap-2.5 text-xs text-slate-600">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Direct WhatsApp Gateway Routing</span>
                    </li>
                    <li className="flex items-center gap-2.5 text-xs text-slate-600 text-indigo-950 font-semibold">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Dedicated Indian Account Specialist</span>
                    </li>
                  </ul>
                </div>

                <button 
                  onClick={() => {
                    setIsRegistering(true);
                    const el = document.getElementById('auth-card');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }} 
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl py-2.5 text-xs font-semibold tracking-wider transition-colors mt-8 uppercase"
                >
                  Inquire Enterprise Account
                </button>
              </div>

            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-indigo-600 rounded flex items-center justify-center text-white font-bold text-xs">BF</div>
            <span className="font-semibold text-white">BillFlow SaaS Invoicing Systems</span>
          </div>
          <div>
            <span>© 2026 BillFlow. Built with strict compliance metrics (GST System Rule 46). Reserved for SMEs.</span>
          </div>
          <div className="flex gap-4">
            <span className="hover:text-white cursor-pointer">Security Audited</span>
            <span className="text-slate-700">|</span>
            <span className="hover:text-white cursor-pointer">Privacy Policy</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
