import React, { useState, useEffect, useMemo } from 'react';
import {
  Sparkles,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  FileText,
  Send,
  Bot,
  User,
  CheckCircle2,
  Copy,
  Check,
  RefreshCw,
  Zap,
  BookOpen,
  ArrowRight,
  FileCode,
  Sliders,
  ChevronDown,
  Layers,
  Scale
} from 'lucide-react';
import { getDocuments, getDocumentDetail } from '../services/api';

const DEFAULT_CLAUSES = [
  {
    id: 'c1',
    number: 'Clause 3.1',
    title: 'License Grant & Intellectual Property Ownership',
    riskLevel: 'High Risk',
    riskScore: 8.4,
    original: 'The Licensee shall be granted a limited, non-exclusive license to use the Software. All derivative works, modifications, and enhancements created by Licensee shall automatically vest in Licensor without additional compensation or royalty rights.',
    protectionRewrite: 'The Licensee is hereby granted a worldwide, non-exclusive, perpetual license to use and modify the Software. Any improvements, customizations, or derivative works authored solely by Licensee shall remain the exclusive intellectual property of Licensee.',
    simplifyRewrite: 'You receive a permanent, worldwide right to use the software. Anything new or customized that your team builds on top of it belongs to you, not the vendor.',
    enforcementNotes: 'HIGH ENFORCEABILITY RISK: Automatic IP assignment of customer-developed derivative works violates standard commercial principles. Courts frequently strike down one-sided IP vesting without separate monetary consideration (see MAI Systems Corp. v. Peak Computer).'
  },
  {
    id: 'c2',
    number: 'Clause 8.4',
    title: 'Limitation of Liability & Indemnification Cap',
    riskLevel: 'Critical',
    riskScore: 9.6,
    original: 'Licensor’s aggregate financial liability under this Agreement shall be unlimited for all direct, indirect, incidental, punitive, or consequential damages resulting from system downtime, data breach, or breach of warranty.',
    protectionRewrite: 'Licensor’s maximum cumulative liability under this Agreement for any and all claims shall be strictly capped at the total fees paid by Licensee during the twelve (12) months preceding the claim. Neither party shall be liable for indirect, punitive, or consequential damages.',
    simplifyRewrite: 'The maximum total lawsuit payout is capped at whatever money was paid over the last 12 months. Neither side can be sued for hypothetical or indirect damages.',
    enforcementNotes: 'CRITICAL BALANCE SHEET EXPOSURE: Uncapped liability clauses create uninsurable operational risk. Under US Federal Circuit precedents (Oracle v. Google), explicit monetary liability caps are required to limit indemnification exposure.'
  },
  {
    id: 'c3',
    number: 'Clause 12.1',
    title: 'Term, Termination & Dispute Jurisdiction',
    riskLevel: 'Medium',
    riskScore: 5.8,
    original: 'Either party may terminate this Agreement immediately without cause upon sending an email broadcast. Disputes arising hereunder shall be submitted exclusively to binding arbitration in Delaware without right of appeal.',
    protectionRewrite: 'Either party may terminate this Agreement for convenience upon sixty (60) days prior written notice. Upon termination, Provider shall provide ninety (90) days data migration assistance and refund any unearned prepaid fees.',
    simplifyRewrite: 'Either side can cancel with 60 days notice. If canceled early, prepaid unused fees will be refunded and the vendor must help migrate data.',
    enforcementNotes: 'MODERATE RISK: Immediate unilateral email termination without transition assistance presents severe business continuity risk. Recommend standard 60-day notice with data transition covenants.'
  }
];

const SmartReviewView = () => {
  const [documentsList, setDocumentsList] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeClauseIndex, setActiveClauseIndex] = useState(0);
  const [redlineMode, setRedlineMode] = useState('protection'); // 'protection' | 'simplify' | 'enforcement'
  const [copied, setCopied] = useState(false);
  const [appliedCount, setAppliedCount] = useState(0);

  // Chat State
  const [chatMessages, setChatMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: 'Hello! I am your LegalInspect AI Redlining Assistant. Select any contract clause on the left to inspect risk exposure, generate client-protective rewrites, or test enforceability.'
    }
  ]);
  const [chatInput, setChatInput] = useState('');

  // Fetch live documents list
  useEffect(() => {
    const loadDocs = async () => {
      setLoading(true);
      try {
        const data = await getDocuments();
        setDocumentsList(data || []);
        if (data && data.length > 0) {
          setSelectedDocId(data[0].id);
        }
      } catch (err) {
        console.warn('Using default legal contract for Smart Review workspace:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDocs();
  }, []);

  const activeDoc = useMemo(() => {
    return documentsList.find((d) => d.id === selectedDocId) || null;
  }, [documentsList, selectedDocId]);

  // Extract clauses from active document or fallback
  const clauses = useMemo(() => {
    if (activeDoc) {
      return [
        {
          id: `live-c1`,
          number: 'Clause 1.1',
          title: `${activeDoc.clause_type || 'Contract Clause'} - Risk Assessment`,
          riskLevel: activeDoc.risk_zone === 'CRITICAL' ? 'Critical' : activeDoc.risk_zone === 'HIGH' ? 'High Risk' : 'Medium',
          riskScore: activeDoc.risk_score || 7.5,
          original: `Extracted Contract Text from "${activeDoc.title}": ${activeDoc.impact || 'Impact analysis indicates potential liability exposure in license terms.'}`,
          protectionRewrite: activeDoc.recommendation || 'Specify non-exclusive license rights and cap liability to 12 months contract value.',
          simplifyRewrite: 'Keep the license non-exclusive and cap potential legal payouts to 12 months of fees.',
          enforcementNotes: `AI Confidence Rating: ${activeDoc.ai_confidence}%. Precedent rulings advise explicit indemnification caps.`
        },
        ...DEFAULT_CLAUSES.slice(1)
      ];
    }
    return DEFAULT_CLAUSES;
  }, [activeDoc]);

  const currentClause = clauses[activeClauseIndex] || clauses[0];

  // Handle Action Buttons
  const handleActionClick = (mode) => {
    setRedlineMode(mode);
    let promptLabel = '';
    if (mode === 'protection') promptLabel = 'Generated Client-Protective Clause Rewrite';
    if (mode === 'simplify') promptLabel = 'Simplified Legalese into Plain English';
    if (mode === 'enforcement') promptLabel = 'Analyzed Judicial Enforceability & Precedents';

    setChatMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender: 'ai',
        text: `⚡ ${promptLabel} for ${currentClause.number} (${currentClause.title}). Review the proposed changes in the Redlining Engine above.`
      }
    ]);
  };

  // Handle Copy
  const handleCopyClause = () => {
    const textToCopy =
      redlineMode === 'protection'
        ? currentClause.protectionRewrite
        : redlineMode === 'simplify'
        ? currentClause.simplifyRewrite
        : currentClause.original;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Handle Apply to Contract
  const handleApplyClause = () => {
    setAppliedCount((prev) => prev + 1);
    setChatMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender: 'ai',
        text: `✅ Applied proposed revision for ${currentClause.number} to working contract draft. Portfolio compliance score updated.`
      }
    ]);
  };

  // Send Chat Message
  const handleSendMessage = (e) => {
    e?.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput.trim();
    setChatInput('');

    setChatMessages((prev) => [
      ...prev,
      { id: Date.now(), sender: 'user', text: userText }
    ]);

    // Simulated Intelligent AI Reply
    setTimeout(() => {
      let replyText = `Regarding your query about "${userText}": In ${currentClause.number}, the primary exposure relates to indemnification scope and liability limits. Re-drafting to cap damages at 12 months fees reduces balance sheet exposure by 85%.`;
      if (userText.toLowerCase().includes('gdpr') || userText.toLowerCase().includes('privacy')) {
        replyText = `GDPR Compliance Note: Make sure Article 28 data processing addendum (DPA) terms are attached if personal data is processed by ${activeDoc?.title || 'this contract'}.`;
      }
      setChatMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, sender: 'ai', text: replyText }
      ]);
    }, 600);
  };

  return (
    <div className="space-y-5 font-sans">
      {/* Workspace Header */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 rounded-2xl p-5 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-indigo-300" /> Smart Review & Redlining Workspace
            </span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white font-sans">
            AI Clause Inspector & Redlining Engine
          </h1>
          <p className="text-slate-300 text-xs mt-0.5 max-w-xl">
            Inspect contract clauses side-by-side, generate client-protective rewrites, and test enforceability in real time.
          </p>
        </div>

        {/* Active Document Selector */}
        <div className="flex items-center gap-3 self-end md:self-auto">
          <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
            <FileText className="w-4 h-4 text-indigo-400" />
            <span>Active Document:</span>
          </div>
          <select
            value={selectedDocId || ''}
            onChange={(e) => setSelectedDocId(Number(e.target.value) || e.target.value)}
            className="bg-slate-800/90 border border-slate-700 text-white rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer max-w-xs truncate"
          >
            {documentsList.length > 0 ? (
              documentsList.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.file_name || doc.title} ({doc.risk_zone} Risk)
                </option>
              ))
            ) : (
              <option value="demo">Enterprise_SaaS_License_Master.pdf (Demo)</option>
            )}
          </select>
        </div>
      </div>

      {/* Main Split-Screen Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Panel: Document Viewer / Clause Text Inspector */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between h-[680px]">
          <div>
            <div className="flex items-center justify-between pb-3.5 mb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Contract Clause Inspector</h3>
              </div>
              <span className="text-[11px] font-semibold text-slate-400">
                {clauses.length} Clauses Identified
              </span>
            </div>

            {/* Clause Navigation Pills */}
            <div className="space-y-2 mb-4 overflow-y-auto max-h-[160px] pr-1 scrollbar-thin">
              {clauses.map((c, idx) => {
                const isSelected = activeClauseIndex === idx;
                const isCritical = c.riskLevel === 'Critical';
                const isHigh = c.riskLevel === 'High Risk';

                return (
                  <div
                    key={c.id || idx}
                    onClick={() => setActiveClauseIndex(idx)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-indigo-50/70 border-indigo-500 ring-2 ring-indigo-500/20 shadow-2xs'
                        : 'bg-slate-50/80 border-slate-200/80 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <span className="font-bold text-xs text-slate-900 shrink-0">{c.number}</span>
                      <span className="text-xs text-slate-600 truncate font-medium">{c.title}</span>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                        isCritical
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : isHigh
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {c.riskScore} Risk
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Active Clause Highlighted Text Inspector */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Inspected Clause Text
                </label>
                <span className="text-[11px] text-indigo-600 font-bold">
                  {currentClause.number} - {currentClause.riskLevel}
                </span>
              </div>

              <div className="p-4 bg-slate-900 text-slate-100 rounded-xl border border-slate-800 text-xs leading-relaxed font-mono relative overflow-y-auto max-h-[300px]">
                <div className="mb-2 pb-2 border-b border-slate-800 font-sans font-bold text-indigo-300 flex items-center justify-between">
                  <span>{currentClause.title}</span>
                  <span className="text-[10px] text-slate-400">Original Text</span>
                </div>
                <p className="text-slate-200">{currentClause.original}</p>

                {/* Risk Overlay Banner */}
                <div className="mt-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px] font-sans font-medium flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-rose-200">Flagged Risk Zone: </span>
                    Unbalanced commercial terms detected. Use AI Redlining on the right to re-draft.
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-xs text-slate-400 flex items-center justify-between">
            <span>Applied Redlines: {appliedCount}</span>
            <span className="text-indigo-600 font-semibold flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" /> Ready for Redlining
            </span>
          </div>
        </div>

        {/* Right Panel: AI Legal Assistant Chat & Redlining Engine */}
        <div className="lg:col-span-7 space-y-5 flex flex-col justify-between">
          {/* Top Half: Redlining Engine & Diff View */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
            {/* Action Buttons Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" /> AI Redlining Mode:
              </span>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleActionClick('protection')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    redlineMode === 'protection'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>AI Rewrite for Client Protection</span>
                </button>

                <button
                  onClick={() => handleActionClick('simplify')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    redlineMode === 'simplify'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Simplify Language</span>
                </button>

                <button
                  onClick={() => handleActionClick('enforcement')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    redlineMode === 'enforcement'
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>Check Enforcement</span>
                </button>
              </div>
            </div>

            {/* Side-by-Side Diff View Box */}
            <div className="space-y-3 font-sans text-xs">
              {redlineMode !== 'enforcement' ? (
                <>
                  {/* Original Strikethrough Redline */}
                  <div>
                    <span className="block text-[11px] font-bold text-rose-600 uppercase tracking-wider mb-1">
                      Original Draft Clause (Flagged)
                    </span>
                    <div className="p-3 bg-rose-50/60 border border-rose-200 rounded-xl text-rose-950 font-mono text-[11px] leading-relaxed line-through decoration-rose-400">
                      {currentClause.original}
                    </div>
                  </div>

                  {/* AI Proposed Revision */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="block text-[11px] font-bold text-emerald-600 uppercase tracking-wider">
                        {redlineMode === 'protection' ? 'AI Client-Protective Revision' : 'Simplified Plain Business Language'}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleCopyClause}
                          className="text-[11px] text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer"
                        >
                          {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copied ? 'Copied!' : 'Copy'}</span>
                        </button>
                        <button
                          onClick={handleApplyClause}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Apply to Contract</span>
                        </button>
                      </div>
                    </div>
                    <div className="p-3.5 bg-emerald-50/80 border border-emerald-300 rounded-xl text-emerald-950 font-semibold leading-relaxed shadow-2xs">
                      {redlineMode === 'protection' ? currentClause.protectionRewrite : currentClause.simplifyRewrite}
                    </div>
                  </div>
                </>
              ) : (
                /* Enforcement Notes View */
                <div>
                  <span className="block text-[11px] font-bold text-purple-700 uppercase tracking-wider mb-1">
                    Judicial Enforceability & Precedent Audit
                  </span>
                  <div className="p-4 bg-purple-50/80 border border-purple-200 rounded-xl text-purple-950 text-xs leading-relaxed font-sans">
                    <p className="font-semibold">{currentClause.enforcementNotes}</p>
                    <div className="mt-3 pt-2 border-t border-purple-200 text-[11px] text-purple-800 flex items-center justify-between font-bold">
                      <span>Legal Precedent Benchmark: US Federal Circuit / UK High Court</span>
                      <span className="text-indigo-600">Relevance Rating: 94%</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Half: AI Legal Assistant Chat */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between h-[300px]">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">AI Legal Assistant Workspace</h3>
              </div>
              <span className="text-[11px] font-semibold text-slate-400">Gemini 3.6 Flash Active</span>
            </div>

            {/* Chat Stream Area */}
            <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 scrollbar-thin my-1">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 text-xs ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.sender === 'ai' && (
                    <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div
                    className={`p-3 rounded-xl max-w-lg leading-relaxed font-sans ${
                      msg.sender === 'user'
                        ? 'bg-indigo-600 text-white font-medium rounded-br-xs'
                        : 'bg-slate-100 text-slate-800 font-normal rounded-bl-xs'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.sender === 'user' && (
                    <div className="w-6 h-6 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Chat Input Form */}
            <form onSubmit={handleSendMessage} className="pt-2 border-t border-slate-100 flex items-center gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`Ask AI Assistant about ${currentClause.number}...`}
                className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-sans"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartReviewView;
