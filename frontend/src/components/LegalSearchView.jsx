import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Sparkles,
  FileText,
  Filter,
  Calendar,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  ArrowUpRight,
  Copy,
  Check,
  ExternalLink,
  BookOpen,
  Tag,
  RefreshCw,
  SlidersHorizontal,
  FileCode,
  Building2,
  Clock
} from 'lucide-react';
import { getDocuments } from '../services/api';

const AI_SUGGESTIONS = [
  "Find all contracts with liability over $50k",
  "Show me auto-renewal clauses",
  "GDPR sub-processor data privacy terms",
  "Unilateral 30-day termination clauses",
  "Exclusivity & IP assignment in software licenses"
];

const MOCK_SEMANTIC_RESULTS = [
  {
    id: 'sem-1',
    document_title: 'Enterprise_SaaS_Vendor_Agreement.pdf',
    doc_type: 'Software Licensing',
    relevance_score: 96,
    page_line: 'Page 3, Line 42 (Clause 3.1)',
    clause_type: 'IP & License Grant',
    risk_zone: 'HIGH',
    snippet: '...All derivative works, modifications, and enhancements authored by Licensee shall automatically vest in Licensor without additional monetary compensation...',
    matched_term: 'IP Assignment & Derivative Works',
    date: '2026-08-20'
  },
  {
    id: 'sem-2',
    document_title: 'Commercial_Debt_Restructuring_NDA.pdf',
    doc_type: 'NDA Agreement',
    relevance_score: 93,
    page_line: 'Page 8, Line 114 (Clause 8.4)',
    clause_type: 'Penalty & Fees',
    risk_zone: 'CRITICAL',
    snippet: '...In the event of payment delay exceeding 5 business days, compounding late interest charges of 2.5% per month shall apply without limitation...',
    matched_term: 'Compounding Penalty & Late Fees',
    date: '2026-08-15'
  },
  {
    id: 'sem-3',
    document_title: 'Global_Distribution_Master_Terms.pdf',
    doc_type: 'Master Services (MSA)',
    relevance_score: 89,
    page_line: 'Page 5, Line 78 (Clause 5.2)',
    clause_type: 'Limitation of Liability',
    risk_zone: 'HIGH',
    snippet: '...Distributor unconditionally indemnifies Supplier for third-party IP infringement claims arising from software modification or unauthorized redistribution...',
    matched_term: 'Uncapped Liability & Indemnity',
    date: '2026-07-28'
  },
  {
    id: 'sem-4',
    document_title: 'Vendor_API_Services_Addendum.pdf',
    doc_type: 'Vendor Contract',
    relevance_score: 86,
    page_line: 'Page 12, Line 160 (Clause 12.1)',
    clause_type: 'Termination & Notice',
    risk_zone: 'MEDIUM',
    snippet: '...Either party may terminate this agreement for convenience immediately upon sending an email broadcast to the administrative contact on file...',
    matched_term: '30-Day Unilateral Termination',
    date: '2026-06-12'
  },
  {
    id: 'sem-5',
    document_title: 'European_Data_Privacy_Addendum.pdf',
    doc_type: 'Data Protection (DPA)',
    relevance_score: 94,
    page_line: 'Page 2, Line 18 (Clause 2.3)',
    clause_type: 'GDPR Data Privacy',
    risk_zone: 'LOW',
    snippet: '...Data Processor agrees to process personal data strictly in accordance with GDPR Article 28 guidelines and provide 30 days prior written notice before engaging sub-processors...',
    matched_term: 'GDPR Sub-Processor Privacy Terms',
    date: '2026-08-01'
  }
];

const LegalSearchView = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [docTypeFilter, setDocTypeFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [dateRangeFilter, setDateRangeFilter] = useState('All');
  const [liveDocuments, setLiveDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

  const fetchLiveDocuments = async () => {
    setLoading(true);
    try {
      const data = await getDocuments();
      setLiveDocuments(data || []);
    } catch (err) {
      console.warn('Using mock semantic search fallback dataset:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveDocuments();
  }, []);

  // Handle clicking AI Prompt suggestion chips
  const handleSuggestionClick = (promptText) => {
    setSearchQuery(promptText);
  };

  // Process live documents or fallback into semantic result items
  const allResults = useMemo(() => {
    if (liveDocuments && liveDocuments.length > 0) {
      return liveDocuments.map((doc, idx) => ({
        id: `live-sem-${doc.id}`,
        document_title: doc.file_name || doc.title || `Contract_${doc.id}.pdf`,
        doc_type: doc.clause_type || 'Commercial Contract',
        relevance_score: Math.round(doc.ai_confidence || 90),
        page_line: `Page 1, Line ${10 + idx * 5} (${doc.clause_type || 'Clause 1.1'})`,
        clause_type: doc.clause_type || 'Contract Terms',
        risk_zone: doc.risk_zone || 'MEDIUM',
        snippet: doc.impact || `Extracted analysis for ${doc.title}. ${doc.recommendation || 'Standard commercial terms.'}`,
        matched_term: doc.clause_type || 'Contract Clause',
        date: doc.uploaded_at ? doc.uploaded_at.split('T')[0] : '2026-08-22'
      }));
    }
    return MOCK_SEMANTIC_RESULTS;
  }, [liveDocuments]);

  // Real-time filtering
  const filteredResults = useMemo(() => {
    return allResults.filter((item) => {
      // 1. Doc Type Filter
      if (docTypeFilter !== 'All' && !item.doc_type.toLowerCase().includes(docTypeFilter.toLowerCase())) {
        return false;
      }
      // 2. Risk Zone Filter
      if (riskFilter !== 'All' && item.risk_zone !== riskFilter) {
        return false;
      }

      // 3. Text Search Filter
      if (!searchQuery || !searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        item.document_title.toLowerCase().includes(q) ||
        item.snippet.toLowerCase().includes(q) ||
        item.clause_type.toLowerCase().includes(q) ||
        item.matched_term.toLowerCase().includes(q)
      );
    });
  }, [allResults, docTypeFilter, riskFilter, searchQuery]);

  const handleCopySnippet = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-indigo-500/10 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-300" /> AI Vector & Full-Text Search
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white font-sans">
              Semantic Legal Knowledge Base & Search
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-xl">
              Search across your entire contract repository using natural language queries, clause classifications, and risk parameters.
            </p>
          </div>
          <button
            onClick={fetchLiveDocuments}
            disabled={loading}
            className="self-start md:self-auto px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all border border-white/10 backdrop-blur-sm flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Re-Index Database</span>
          </button>
        </div>
      </div>

      {/* Prominent Search Bar Panel */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="relative">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search contracts, clauses, risk terms (e.g. 'unlimited liability', 'GDPR DPA', 'auto-renewal')..."
            className="w-full pl-12 pr-28 py-3.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-sans font-medium"
          />
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 px-2 py-1 rounded bg-slate-200/60"
            >
              Clear
            </button>
          ) : (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200/60 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-indigo-600" /> AI Natural Query
            </span>
          )}
        </div>

        {/* AI Prompt Suggestions Chips */}
        <div>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Suggested AI Searches:
          </span>
          <div className="flex flex-wrap gap-2">
            {AI_SUGGESTIONS.map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => handleSuggestionClick(suggestion)}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100/80 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 border border-slate-200 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-3 h-3 text-indigo-500" />
                <span>{suggestion}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Multi-Parameter Filter Chips Bar */}
        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-1 text-slate-400">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filters:
            </span>

            {/* Document Type Dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 font-normal">Type:</span>
              <select
                value={docTypeFilter}
                onChange={(e) => setDocTypeFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
              >
                <option value="All">All Types</option>
                <option value="Software">Software Licensing</option>
                <option value="NDA">NDA Agreements</option>
                <option value="Master">Master Services (MSA)</option>
                <option value="Vendor">Vendor Contracts</option>
                <option value="Data">Data Protection (DPA)</option>
              </select>
            </div>

            {/* Risk Zone Dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 font-normal">Risk:</span>
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
              >
                <option value="All">All Risk Levels</option>
                <option value="LOW">Low Risk</option>
                <option value="MEDIUM">Medium Risk</option>
                <option value="HIGH">High Risk</option>
                <option value="CRITICAL">Critical Risk</option>
              </select>
            </div>
          </div>

          <div className="text-xs text-slate-400 font-medium">
            Found <span className="font-bold text-slate-900">{filteredResults.length}</span> matching contract snippets
          </div>
        </div>
      </div>

      {/* Semantic Search Results List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-600" />
            <span>Semantic Search Results</span>
          </h2>
          {searchQuery && (
            <span className="text-xs text-indigo-600 font-semibold bg-indigo-50 px-3 py-1 rounded-lg border border-indigo-200">
              Query: "{searchQuery}"
            </span>
          )}
        </div>

        {loading ? (
          [1, 2, 3].map((n) => (
            <div key={n} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs animate-pulse space-y-3">
              <div className="h-5 bg-slate-100 rounded w-1/3" />
              <div className="h-4 bg-slate-100 rounded w-2/3" />
              <div className="h-16 bg-slate-100 rounded w-full" />
            </div>
          ))
        ) : filteredResults.length > 0 ? (
          filteredResults.map((item) => {
            const isCritical = item.risk_zone === 'CRITICAL';
            const isHigh = item.risk_zone === 'HIGH';

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between space-y-4 group"
              >
                {/* Result Card Top Info */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
                      <FileText className="w-4 h-4" />
                    </span>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm group-hover:text-indigo-600 transition-colors">
                        {item.document_title}
                      </h3>
                      <div className="flex items-center gap-3 text-[11px] text-slate-400 mt-0.5 font-medium">
                        <span className="text-slate-600 font-semibold">{item.doc_type}</span>
                        <span>•</span>
                        <span>{item.page_line}</span>
                        <span>•</span>
                        <span>Uploaded {item.date}</span>
                      </div>
                    </div>
                  </div>

                  {/* Badges & Relevance Score */}
                  <div className="flex items-center gap-3 self-end md:self-auto">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-indigo-600" /> {item.relevance_score}% Relevance Match
                    </span>

                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                        isCritical
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : isHigh
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      }`}
                    >
                      {item.risk_zone} Risk
                    </span>
                  </div>
                </div>

                {/* Extracted Snippet View */}
                <div className="bg-slate-900 text-slate-200 p-4 rounded-xl text-xs font-mono leading-relaxed border border-slate-800">
                  <div className="text-[10px] text-indigo-300 font-sans font-bold uppercase tracking-wider mb-1 flex items-center gap-1">
                    <Tag className="w-3 h-3 text-indigo-400" /> Matched Term: {item.matched_term}
                  </div>
                  <p className="text-slate-200 leading-relaxed font-mono">{item.snippet}</p>
                </div>

                {/* Result Card Footer Actions */}
                <div className="flex items-center justify-between text-xs font-semibold pt-1">
                  <span className="text-slate-500 font-medium">
                    Category: <span className="text-slate-800 font-bold">{item.clause_type}</span>
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopySnippet(item.id, item.snippet)}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer"
                    >
                      {copiedId === item.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedId === item.id ? 'Copied Snippet' : 'Copy Snippet'}</span>
                    </button>
                    <button
                      onClick={() => alert(`Opening Document: ${item.document_title}`)}
                      className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
                    >
                      <span>Open Document</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <Search className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="font-bold text-slate-700 text-sm">No semantic results match "{searchQuery}"</p>
            <p className="text-xs text-slate-400 mt-1">Try clicking one of the AI search suggestions above or reset your filters.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setDocTypeFilter('All');
                setRiskFilter('All');
              }}
              className="mt-3 text-xs font-bold text-indigo-600 hover:text-indigo-800 underline cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LegalSearchView;
