import React, { useState } from 'react';
import { useSaaS } from '../context/SaaSContext';
import { Invoice } from '../types';
import { 
  MessageSquare, Mail, AlertTriangle, Play, CheckCircle, Smartphone, 
  Send, RefreshCw, X, HelpCircle, Phone, Info, ChevronRight, Check, Sparkles
} from 'lucide-react';

export const FollowUps: React.FC = () => {
  const { invoices, businessProfile, reminders, addReminder, sendReminderSimulated } = useSaaS();
  
  // Outstanding filter (Pending or Overdue Invoices)
  const outstandingInvoices = invoices.filter(inv => inv.type === 'invoice' && (inv.status === 'Pending' || inv.status === 'Overdue'));

  // Active Selected Invoice to send follow-up
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(() => {
    return outstandingInvoices.length > 0 ? outstandingInvoices[0] : null;
  });

  const [channel, setChannel] = useState<'whatsapp' | 'email'>('whatsapp');
  const [customText, setCustomText] = useState('');
  const [isSendingSim, setIsSendingSim] = useState(false);
  const [deliveredSuccessfully, setDeliveredSuccessfully] = useState(false);

  // States for live smart AI reminder rewrite
  const [aiTone, setAiTone] = useState<string>('Professional');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const handleImproveReminderWithAI = async () => {
    if (!customText.trim()) return;
    setIsAiLoading(true);
    setAiError('');
    try {
      const res = await fetch('/api/ai/improve-reminder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reminderText: customText, tone: aiTone })
      });
      const data = await res.json();
      if (res.ok) {
        setCustomText(data.response);
      } else {
        setAiError(data.error || 'Failed to improve the reminder copy.');
      }
    } catch (err) {
      setAiError('Unable to connect to BillFlow AI rewrite server.');
    } finally {
      setIsAiLoading(false);
    }
  };

  // Sync draft text whenever selected invoice or channel shifts
  React.useEffect(() => {
    if (!selectedInvoice) {
      setCustomText('');
      return;
    }

    if (channel === 'whatsapp') {
      const template = `Dear Systems Team at ${selectedInvoice.customerName},\n\nThis is a friendly reminder that invoice ${selectedInvoice.invoiceNumber} of amount ₹${selectedInvoice.grandTotal.toLocaleString('en-IN')} was due on ${selectedInvoice.dueDate} and is pending collection.\n\nPlease clear the outstanding dues to your earliest.\n\nBank Transfer Dues Routing:\nBank: ${businessProfile.bankName || 'HDFC Bank'}\nA/C No: ${businessProfile.bankAccount || '502000...'}\nIFSC: ${businessProfile.bankIfsc || 'HDFC0000060'}\n\nWarmly,\n${businessProfile.companyName}`;
      setCustomText(template);
    } else {
      const template = `Subject: Dues Collection Urgent: Invoice ${selectedInvoice.invoiceNumber} (${selectedInvoice.customerName})\n\nDear Accounts Team,\n\nI hope you are doing well. This mail represents our routine system notification regarding outstanding billing INV Ref ${selectedInvoice.invoiceNumber} of total sum ₹${selectedInvoice.grandTotal.toLocaleString('en-IN')}.\n\nThe invoice crossed its credit terms timeline on ${selectedInvoice.dueDate}.\n\nPlease process the settlement at your earliest convenience. Our standard wire instructions are outlined inside the invoice footer.\n\nWarm regards,\n\nBilling Systems Dept\n${businessProfile.companyName}`;
      setCustomText(template);
    }
    setDeliveredSuccessfully(false);
  }, [selectedInvoice, channel, businessProfile]);

  // Handle active dispatch click
  const handleTriggerFollowUp = async () => {
    if (!selectedInvoice) return;
    setIsSendingSim(true);
    setDeliveredSuccessfully(false);

    // Record the reminder context on state
    addReminder({
      invoiceId: selectedInvoice.id,
      customerId: selectedInvoice.customerId,
      customerName: selectedInvoice.customerName,
      customerPhone: "+91 99887 76655", // Mock or retrieve from customer profile in real
      customerEmail: "accounts@purchaser.com",
      invoiceNumber: selectedInvoice.invoiceNumber,
      amount: selectedInvoice.grandTotal,
      dueDate: selectedInvoice.dueDate,
      channel: channel,
      message: customText
    });

    // Simulate sending progress with trigger animation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsSendingSim(false);
    setDeliveredSuccessfully(true);
  };

  return (
    <div id="followups-tab" className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">Follow-up & Chase Reminders</h2>
        <p className="text-xs text-slate-400">Reduce payment delays. Standardize outreach follow-up alerts sent straight to debtor WhatsApp devices or Email inboxes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left pane: Debtors waiting list selection */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
          <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400">Overdue Debtors Pending Collection</span>
          
          {outstandingInvoices.length === 0 ? (
            <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl">
              <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-700">Perfect settlement ratio</p>
              <p className="text-[10px] text-slate-400 mt-1">Zero bills are currently awaiting payments.</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
              {outstandingInvoices.map(inv => {
                const isActive = selectedInvoice?.id === inv.id;
                const overdue = inv.status === 'Overdue';
                return (
                  <div 
                    key={inv.id}
                    onClick={() => { setSelectedInvoice(inv); setDeliveredSuccessfully(false); }}
                    className={`p-3 border rounded-xl cursor-pointer transition-all flex items-center justify-between gap-3 ${isActive ? 'bg-indigo-50 border-indigo-400 text-indigo-950 font-bold' : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'}`}
                  >
                    <div className="min-w-0">
                      <span className="block text-xs font-bold truncate max-w-[150px]" title={inv.customerName}>
                        {inv.customerName}
                      </span>
                      <span className="block text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest">{inv.invoiceNumber}</span>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="block text-xs font-mono font-extrabold text-slate-950">₹{inv.grandTotal.toLocaleString('en-IN')}</span>
                      <span className={`inline-block text-[8px] font-bold uppercase rounded-md px-1 mt-0.5 ${overdue ? 'bg-rose-50 text-rose-700 border border-rose-100' : 'bg-amber-50 text-amber-700 border border-amber-100'}`}>
                        {inv.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* SaaS micro stats */}
          {outstandingInvoices.length > 0 && (
            <div className="p-4 bg-indigo-900 text-indigo-100 rounded-xl leading-relaxed">
              <span className="text-[9px] uppercase font-bold tracking-widest block text-indigo-300">SaaS Compliance Metric</span>
              <p className="text-xs font-medium mt-1">Simulated outreach templates achieve an estimation average of <strong>21% response rates</strong> inside 48 hours.</p>
            </div>
          )}
        </div>

        {/* Right pane: Message constructor & Sender Simulator mockup */}
        <div className="lg:col-span-8 space-y-6">
          {selectedInvoice ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
              
              {/* Header inside composer */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Outreach Composer: {selectedInvoice.customerName}</h4>
                  <p className="text-[10px] text-slate-400">Invoice: {selectedInvoice.invoiceNumber} • Overdue balance outstanding: ₹{selectedInvoice.grandTotal.toLocaleString('en-IN')}</p>
                </div>
                
                {/* Channel Selector */}
                <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200/80 max-w-max self-start sm:self-auto">
                  <button 
                    onClick={() => setChannel('whatsapp')}
                    className={`px-3 py-1 bg-white text-[10px] font-bold rounded-md transition-colors flex items-center gap-1 ${channel === 'whatsapp' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>WhatsApp SMS</span>
                  </button>
                  <button 
                    onClick={() => setChannel('email')}
                    className={`px-3 py-1 bg-white text-[10px] font-bold rounded-md transition-colors flex items-center gap-1 ${channel === 'email' ? 'bg-indigo-600 text-white shadow' : 'text-slate-500 hover:text-slate-900'}`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>E-Mail Dispatch</span>
                  </button>
                </div>
              </div>

              {/* Message edit block */}
              <div>
                <div className="flex justify-between items-center mb-1.5 flex-wrap gap-2">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Configure Reminder Copy</label>
                  
                  {/* AI Quick Actions */}
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Tone:</span>
                    <select
                      value={aiTone}
                      onChange={(e) => setAiTone(e.target.value)}
                      className="text-[10px] bg-slate-100 border border-slate-200 rounded px-2 py-1 font-semibold text-slate-700 outline-none hover:bg-slate-200 transition-colors cursor-pointer"
                    >
                      <option value="Professional">💼 Professional</option>
                      <option value="Gentle">🌸 Gentle / Soft</option>
                      <option value="Direct">🎯 Firm / Direct</option>
                      <option value="Urgent">🚨 High Urgency</option>
                    </select>

                    <button
                      onClick={handleImproveReminderWithAI}
                      disabled={isAiLoading || !customText.trim()}
                      className="bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 hover:text-indigo-800 disabled:opacity-50 text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all cursor-pointer shadow-sm"
                    >
                      <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
                      <span>{isAiLoading ? 'Synthesizing...' : 'AI Rewrite'}</span>
                    </button>
                  </div>
                </div>

                {aiError && (
                  <p className="text-[10px] text-rose-500 mb-1 font-bold">⚠ {aiError}</p>
                )}

                <textarea 
                  rows={8}
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  className="w-full bg-slate-50 hover:bg-slate-50/50 focus:bg-white border border-slate-200 focus:border-indigo-500 rounded-xl p-4 text-xs font-medium font-serif leading-relaxed select-text outline-none text-slate-800 transition-colors"
                  placeholder="Draft reminder copy here..."
                />
              </div>

              {/* Dispatch Action Panel */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Info className="w-4 h-4 text-slate-450 shrink-0" />
                  <span>Outgoing channel will be simulated in real-time.</span>
                </div>
                
                <button 
                  onClick={handleTriggerFollowUp}
                  disabled={isSendingSim || deliveredSuccessfully}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:text-slate-500 text-white rounded-xl py-2.5 px-6 text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-md shadow-indigo-100 uppercase tracking-widest shrink-0 self-end sm:self-auto"
                >
                  {isSendingSim ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Transmitting...</span>
                    </>
                  ) : deliveredSuccessfully ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Delivered</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Dispatch Alert</span>
                    </>
                  )}
                </button>
              </div>

              {/* SIMULATION ANIMATION CONTAINER */}
              {(isSendingSim || deliveredSuccessfully) && (
                <div className="p-4 bg-slate-55 relative overflow-hidden rounded-2xl border border-slate-200 mt-4 animate-fade-in bg-slate-50">
                  
                  {isSendingSim && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-700 flex items-center gap-1">
                          <RefreshCw className="w-3.5 h-3.5 text-indigo-600 animate-spin" />
                          <span>Routing Gateway Connection: {channel === 'whatsapp' ? 'Simulating WhatsApp Web API' : 'Simulating SMTP Mail Server'}</span>
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">Running connection logs</span>
                      </div>
                      
                      {/* Progress bar */}
                      <div className="w-full bg-slate-200 h-1 rounded-full overflow-hidden relative">
                        <div className="absolute top-0 left-0 bg-indigo-500 h-full w-2/3 rounded-full animate-pulse"></div>
                      </div>
                      <span className="block text-[10px] text-slate-400">Queueing invoice meta values: Ref ID {selectedInvoice.invoiceNumber} to collection lines. Wait for confirmation handshake.</span>
                    </div>
                  )}

                  {deliveredSuccessfully && (
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2 text-emerald-800 font-semibold">
                        <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                        <span>Transmission Completed Successfully!</span>
                      </div>
                      <p className="text-slate-500 text-[11px] leading-relaxed">
                        Message queued and dispatched under SMS logs. Recipient Customer <strong className="text-slate-800">{selectedInvoice.customerName}</strong> will receive your customized wire instructions and overdue balance calculations on their registered contact device.
                      </p>
                      
                      {/* Log values */}
                      <div className="p-2.5 bg-slate-100 rounded-lg text-[9px] font-mono text-slate-500 flex justify-between">
                        <span>HANDSHAKE STATUS: OK (200)</span>
                        <span>DELIVERY RECEIPT DETECTED: YES</span>
                        <span>CHROME_PORT: 3000 RELAY</span>
                      </div>
                    </div>
                  )}

                </div>
              )}

            </div>
          ) : (
            <div className="h-[300px] flex flex-col justify-center items-center text-center p-6 bg-slate-50/50 border border-dashed border-slate-200 rounded-2xl">
              <MessageSquare className="w-8 h-8 text-slate-300 mb-3" />
              <p className="text-xs font-bold text-slate-700">Outreach Console Idle</p>
              <p className="text-[11px] text-slate-400 mt-1 max-w-sm leading-relaxed">Ensure clients have outstanding balances logged on their accounts. If there is no overdue pending invoice, create one to run tests.</p>
            </div>
          )}
        </div>

      </div>

      {/* HISTORIC CHASE DIAL LIST */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
        <span className="block text-xs font-bold text-slate-800 uppercase tracking-widest">Historical Outreach Transmissions Log</span>
        
        {reminders.length === 0 ? (
          <p className="text-slate-400 text-xs text-center py-6">No historical email or SMS alerts logged this month.</p>
        ) : (
          <div className="divide-y divide-slate-100 max-h-48 overflow-y-auto pr-1">
            {reminders.map(rem => (
              <div key={rem.id} className="p-2.5 flex items-center justify-between text-xs hover:bg-slate-50 rounded-lg">
                <div className="min-w-0">
                  <span className="font-bold text-slate-950 block">{rem.customerName}</span>
                  <span className="block text-[10px] text-slate-400 uppercase">
                    Invoice: {rem.invoiceNumber} • Sent via {rem.channel === 'whatsapp' ? 'WhatsApp Gateway' : 'Bulk SMTP'} on {rem.sentAt ? new Date(rem.sentAt).toLocaleString() : 'Draft Mode'}
                  </span>
                </div>
                <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-wide">
                  {rem.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
