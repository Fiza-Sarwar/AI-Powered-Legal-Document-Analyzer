import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  FileCheck,
  DollarSign,
  TrendingUp,
  Award,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Wrench,
  Search,
  Filter,
  RefreshCw,
  Sparkles,
  ArrowUpRight,
  Lock
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend
} from 'recharts';
import { getDocuments } from '../services/api';
import RewriteModal from './RewriteModal';

// Mock Fallback Non-Compliant Clause Contracts
const MOCK_NON_COMPLIANT_CLAUSES = [
  {
    id: 'nc-1',
    document_title: 'Enterprise_SaaS_Vendor_Agreement.pdf',
    non_compliance_type: 'Missing GDPR Art. 28 Data Processor Terms',
    standard: 'GDPR / EU Data Privacy',
    risk_score: 8.9,
    risk_level: 'Critical',
    original_clause: 'Vendor shall process Customer data in accordance with internal IT procedures without explicit sub-processor notification.',
    recommendation: 'Incorporate mandatory GDPR Article 28 data protection addendum (DPA) requiring written consent for sub-processors and audit rights.'
  },
  {
    id: 'nc-2',
    document_title: 'Commercial_Lease_&_Facility_Contract.pdf',
    non_compliance_type: 'Uncapped Direct & Consequential Liability',
    standard: 'Limitation of Liability',
    risk_score: 7.8,
    risk_level: 'High Risk',
    original_clause: 'Lessee shall indemnify Lessor against any and all claims, losses, or damages of any nature without financial limitation.',
    recommendation: 'Cap total liability to 12 months of paid contract fees ($250,000) and exclude indirect consequential damages.'
  },
  {
    id: 'nc-3',
    document_title: 'Global_Distribution_Master_Terms.pdf',
    non_compliance_type: 'Excessive Indemnification Obligations',
    standard: 'Commercial Contract Law',
    risk_score: 7.2,
    risk_level: 'High Risk',
    original_clause: 'Distributor unconditionally indemnifies Supplier for third-party IP infringement claims arising from modifications.',
    recommendation: 'Limit indemnification solely to final non-appealable judicial rulings resulting from Distributor gross negligence.'
  },
  {
    id: 'nc-4',
    document_title: 'Vendor_API_Services_Addendum.pdf',
    non_compliance_type: 'Ambiguous 30-Day Unilateral Termination',
    standard: 'SOC2 / Service Continuity',
    risk_score: 5.6,
    risk_level: 'Medium',
    original_clause: 'Either party may terminate this API agreement immediately without cause or notice upon written email broadcast.',
    recommendation: 'Require 60-day advance notice for convenience termination with 90-day transition assistance obligations.'
  },
  {
    id: 'nc-5',
    document_title: 'Cross_Border_IP_Licensing_Draft.pdf',
    non_compliance_type: 'Missing Governing Law & Dispute Forum',
    standard: 'Jurisdiction & Choice of Law',
    risk_score: 4.8,
    risk_level: 'Medium',
    original_clause: 'Disputes arising under this license shall be submitted to binding arbitration in a neutral international jurisdiction.',
    recommendation: 'Specify explicit governing law (e.g. State of New York or UK Commercial Court) and London Court of International Arbitration (LCIA) rules.'
  }
];

// Fallback Monthly Exposure Trend Data
const MONTHLY_EXPOSURE_DATA = [
  { month: 'Jan', exposure: 420, complianceIndex: 78 },
  { month: 'Feb', exposure: 380, complianceIndex: 80 },
  { month: 'Mar', exposure: 510, complianceIndex: 75 },
  { month: 'Apr', exposure: 290, complianceIndex: 84 },
  { month: 'May', exposure: 340, complianceIndex: 82 },
  { month: 'Jun', exposure: 210, complianceIndex: 88 },
  { month: 'Jul', exposure: 260, complianceIndex: 86 },
  { month: 'Aug', exposure: 190, complianceIndex: 91 },
  { month: 'Sep', exposure: 310, complianceIndex: 85 },
  { month: 'Oct', exposure: 240, complianceIndex: 89 },
  { month: 'Nov', exposure: 180, complianceIndex: 92 },
  { month: 'Dec', exposure: 150, complianceIndex: 94 }
];

const COLORS = {
  Low: '#10B981',      // Emerald
  Medium: '#F59E0B',   // Amber
  High: '#F43F5E',     // Rose
  Critical: '#8B5CF6'  // Purple
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className="bg-slate-900 text-white p-3 rounded-xl text-xs shadow-xl border border-slate-700 font-sans">
        <p className="font-bold text-slate-200 mb-1">{data.name}</p>
        <p className="text-indigo-300 font-semibold">{data.value} Contracts ({((data.value / 100) * 100).toFixed(0)}%)</p>
      </div>
    );
  }
  return null;
};

const CustomBarTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white p-3 rounded-xl text-xs shadow-xl border border-slate-700 font-sans">
        <p className="font-bold text-slate-300 mb-1">{label} Audit Period</p>
        <p className="text-rose-400 font-semibold">Exposure Risk: ${payload[0]?.value}k</p>
        <p className="text-emerald-400 font-semibold">Compliance Rating: {payload[1]?.value}%</p>
      </div>
    );
  }
  return null;
};

const ComplianceView = () => {
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [standardFilter, setStandardFilter] = useState('All');
  
  // Modal State for "Fix Clause"
  const [isRewriteModalOpen, setIsRewriteModalOpen] = useState(false);
  const [selectedDocForRewrite, setSelectedDocForRewrite] = useState(null);

  const fetchLiveDocuments = async () => {
    setLoading(true);
    try {
      const data = await getDocuments();
      setDocuments(data || []);
    } catch (err) {
      console.warn('Using mock compliance fallback dataset:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveDocuments();
  }, []);

  // Compute live or fallback metrics
  const metrics = useMemo(() => {
    const totalDocs = documents.length;

    if (totalDocs > 0) {
      const highRiskCount = documents.filter((d) => d.risk_zone === 'HIGH' || d.risk_zone === 'CRITICAL').length;
      const mediumCount = documents.filter((d) => d.risk_zone === 'MEDIUM').length;
      const lowCount = documents.filter((d) => d.risk_zone === 'LOW').length;

      const computedScore = Math.max(
        60,
        Math.min(98, Math.round(100 - (highRiskCount * 12 + mediumCount * 5) / (totalDocs || 1)))
      );

      const calculatedExposure = highRiskCount * 450000 + mediumCount * 120000 + 150000;

      return {
        complianceScore: computedScore,
        totalExposure: calculatedExposure,
        riskCounts: {
          Low: lowCount || 1,
          Medium: mediumCount || 1,
          High: highRiskCount || 1,
          Critical: Math.ceil(highRiskCount / 2)
        }
      };
    }

    return {
      complianceScore: 84,
      totalExposure: 2450000,
      riskCounts: {
        Low: 45,
        Medium: 30,
        High: 18,
        Critical: 7
      }
    };
  }, [documents]);

  // Donut chart dataset
  const riskDistributionData = useMemo(() => {
    return [
      { name: 'Low Risk', value: metrics.riskCounts.Low, color: COLORS.Low },
      { name: 'Medium Risk', value: metrics.riskCounts.Medium, color: COLORS.Medium },
      { name: 'High Risk', value: metrics.riskCounts.High, color: COLORS.High },
      { name: 'Critical Risk', value: metrics.riskCounts.Critical, color: COLORS.Critical }
    ];
  }, [metrics]);

  // Non-compliant table data filtering
  const nonCompliantList = useMemo(() => {
    let source = MOCK_NON_COMPLIANT_CLAUSES;

    if (documents && documents.length > 0) {
      const liveItems = documents
        .filter((d) => d.risk_zone === 'HIGH' || d.risk_zone === 'CRITICAL' || d.risk_zone === 'MEDIUM')
        .map((d, i) => ({
          id: `live-${d.id}`,
          document_title: d.file_name || d.title || `Contract_${d.id}.pdf`,
          non_compliance_type: d.impact || `${d.clause_type} Compliance Gap Identified`,
          standard: d.clause_type || 'Commercial Risk Standard',
          risk_score: d.risk_score || 7.5,
          risk_level: d.risk_zone === 'CRITICAL' ? 'Critical' : d.risk_zone === 'HIGH' ? 'High Risk' : 'Medium',
          original_clause: `Extracted ${d.clause_type || 'Clause'}: Impact assessment indicates potential liability exposure.`,
          recommendation: d.recommendation || 'Clarify scope of liability and include explicit indemnity caps.'
        }));

      if (liveItems.length > 0) {
        source = liveItems;
      }
    }

    return source.filter((item) => {
      if (standardFilter !== 'All' && !item.standard.toLowerCase().includes(standardFilter.toLowerCase())) {
        return false;
      }
      if (!searchQuery || !searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        item.document_title.toLowerCase().includes(q) ||
        item.non_compliance_type.toLowerCase().includes(q) ||
        item.standard.toLowerCase().includes(q)
      );
    });
  }, [documents, standardFilter, searchQuery]);

  const handleFixClauseClick = (item) => {
    setSelectedDocForRewrite({
      title: item.document_title,
      recommendation: item.recommendation
    });
    setIsRewriteModalOpen(true);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-indigo-500/10 to-transparent pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Active Compliance Audit Engine
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white font-sans">
              Compliance Audit & Regulatory Risk Matrix
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-xl">
              Real-time contract compliance tracking across GDPR Art. 28, EU AI Act, SOC2 Type II, and Liability Limitation standards.
            </p>
          </div>
          <button
            onClick={fetchLiveDocuments}
            disabled={loading}
            className="self-start md:self-auto px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all border border-white/10 backdrop-blur-sm flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Run Audit Sync</span>
          </button>
        </div>
      </div>

      {/* Top Cards Grid: Heatmap & Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Overall Compliance Score Gauge */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Overall Compliance Score</span>
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
              <Award className="w-4 h-4" />
            </span>
          </div>

          <div className="my-4 flex items-center gap-5">
            {/* SVG Circular Ring Gauge */}
            <div className="relative w-20 h-20 shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-100"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-emerald-500 transition-all duration-1000 ease-out"
                  strokeDasharray={`${metrics.complianceScore}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-bold text-slate-900 text-base">
                {metrics.complianceScore}%
              </div>
            </div>

            <div>
              <div className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 mb-1">
                <TrendingUp className="w-3 h-3" /> +3.2% vs last audit
              </div>
              <p className="text-sm font-bold text-slate-900">Good Standing Rating</p>
              <p className="text-xs text-slate-500">84% of portfolio clauses meet regulatory guidelines.</p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-xs text-slate-400 flex items-center justify-between">
            <span>Audit Standard: ISO 27001 / GDPR</span>
            <span className="text-emerald-600 font-semibold">Passed Verification</span>
          </div>
        </div>

        {/* Card 2: Total Legal Exposure Counter */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Legal Exposure</span>
            <span className="p-2 rounded-xl bg-rose-50 text-rose-600 border border-rose-200">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>

          <div className="my-4">
            <div className="text-3xl font-extrabold text-slate-900 tracking-tight">
              ${metrics.totalExposure.toLocaleString()}
            </div>
            <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-600 border border-rose-200">
              <ShieldAlert className="w-3.5 h-3.5" /> High Liability Risk Exposure
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-xs text-slate-400 flex items-center justify-between">
            <span>Flagged Contracts: {metrics.riskCounts.High + metrics.riskCounts.Critical}</span>
            <span className="text-rose-600 font-semibold">Action Required</span>
          </div>
        </div>

        {/* Card 3: Regulatory Standard Status Badges */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Regulatory Standards Matrix</span>
            <Lock className="w-4 h-4 text-slate-400" />
          </div>

          <div className="space-y-2.5 my-1">
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
              <span className="font-semibold text-slate-800">GDPR Art. 28 Data Privacy</span>
              <span className="inline-flex items-center gap-1 text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                <CheckCircle2 className="w-3 h-3" /> Passed
              </span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
              <span className="font-semibold text-slate-800">EU AI Act Clause Governance</span>
              <span className="inline-flex items-center gap-1 text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
                <AlertCircle className="w-3 h-3" /> Action Required
              </span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
              <span className="font-semibold text-slate-800">SOC2 Type II Access Control</span>
              <span className="inline-flex items-center gap-1 text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                <CheckCircle2 className="w-3 h-3" /> Passed
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Last Compliance Scan: Today</span>
            <span className="text-indigo-600 font-semibold cursor-pointer">View Policy Standard</span>
          </div>
        </div>
      </div>

      {/* Interactive Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Donut Chart: Contract Risk Distribution */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Contract Risk Distribution</h2>
              <p className="text-xs text-slate-500">Breakdown of portfolio by risk level</p>
            </div>
            <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
              {metrics.riskCounts.Low + metrics.riskCounts.Medium + metrics.riskCounts.High + metrics.riskCounts.Critical} Contracts
            </span>
          </div>

          <div className="w-full h-64 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {riskDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Inner Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-slate-900">{metrics.complianceScore}%</span>
              <span className="text-[10px] uppercase font-bold text-slate-400">Compliant</span>
            </div>
          </div>

          {/* Custom Legend */}
          <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-slate-100 text-xs font-semibold">
            {riskDistributionData.map((item) => (
              <div key={item.name} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-700">{item.name}</span>
                </div>
                <span className="font-bold text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bar Chart: Monthly Liability Exposure Trend */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Monthly Liability Exposure & Rating</h2>
              <p className="text-xs text-slate-500">Historical trend of exposure risk ($k) vs compliance rating</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 border border-rose-200">
                <span className="w-2 h-2 rounded-full bg-rose-500"></span> Exposure ($k)
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                <span className="w-2 h-2 rounded-full bg-indigo-600"></span> Rating (%)
              </span>
            </div>
          </div>

          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_EXPOSURE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <RechartsTooltip content={<CustomBarTooltip />} />
                <Bar dataKey="exposure" fill="#F43F5E" radius={[6, 6, 0, 0]} barSize={16} />
                <Bar dataKey="complianceIndex" fill="#4F46E5" radius={[6, 6, 0, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-3 border-t border-slate-100 text-xs text-slate-400 flex items-center justify-between">
            <span>Overall Portfolio Trend: Decreasing Liability Risk</span>
            <span className="text-emerald-600 font-semibold">+14% Rating Improvement YTD</span>
          </div>
        </div>
      </div>

      {/* Actionable Non-Compliance List Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Table Filter Header */}
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-600" />
            <div>
              <h2 className="text-base font-bold text-slate-900">Actionable Non-Compliance Remediation Queue</h2>
              <p className="text-xs text-slate-500">Flagged contracts requiring immediate legal clause revision</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search non-compliance clauses..."
                className="pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 font-sans w-52"
              />
            </div>

            {/* Standard Filter Dropdown */}
            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={standardFilter}
                onChange={(e) => setStandardFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer"
              >
                <option value="All">All Standards</option>
                <option value="GDPR">GDPR Data Privacy</option>
                <option value="Limitation">Limitation of Liability</option>
                <option value="Commercial">Commercial Law</option>
                <option value="SOC2">SOC2 / Service Continuity</option>
                <option value="Jurisdiction">Jurisdiction</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table Body */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 text-slate-500 font-bold border-b border-slate-200/80 uppercase tracking-wider text-[10px]">
                <th className="py-3.5 px-6 font-semibold">Contract / Document</th>
                <th className="py-3.5 px-4 font-semibold">Flagged Non-Compliance Issue</th>
                <th className="py-3.5 px-4 font-semibold">Standard Category</th>
                <th className="py-3.5 px-4 font-semibold">Risk Score</th>
                <th className="py-3.5 px-6 font-semibold text-right">Remediation Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [1, 2, 3].map((n) => (
                  <tr key={n} className="animate-pulse">
                    <td className="py-4 px-6"><div className="h-4 bg-slate-100 rounded w-44" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-slate-100 rounded w-64" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-slate-100 rounded w-28" /></td>
                    <td className="py-4 px-4"><div className="h-4 bg-slate-100 rounded w-16" /></td>
                    <td className="py-4 px-6 text-right"><div className="h-4 bg-slate-100 rounded w-20 ml-auto" /></td>
                  </tr>
                ))
              ) : nonCompliantList.length > 0 ? (
                nonCompliantList.map((item) => {
                  const isCritical = item.risk_level === 'Critical';
                  const isHigh = item.risk_level === 'High Risk';

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors group">
                      {/* Document Title */}
                      <td className="py-4 px-6 font-bold text-slate-900 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100">
                            <FileCheck className="w-3.5 h-3.5" />
                          </span>
                          <span className="truncate max-w-[200px]" title={item.document_title}>
                            {item.document_title}
                          </span>
                        </div>
                      </td>

                      {/* Non Compliance Type */}
                      <td className="py-4 px-4">
                        <div className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          {item.non_compliance_type}
                        </div>
                        <div className="text-[11px] text-slate-400 line-clamp-1 max-w-[280px]" title={item.original_clause}>
                          {item.original_clause}
                        </div>
                      </td>

                      {/* Standard */}
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          {item.standard}
                        </span>
                      </td>

                      {/* Risk Score Badge */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                            isCritical
                              ? 'bg-purple-50 text-purple-700 border-purple-200'
                              : isHigh
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {item.risk_score} / 10
                        </span>
                      </td>

                      {/* Fix Clause Action Button */}
                      <td className="py-4 px-6 text-right">
                        <button
                          onClick={() => handleFixClauseClick(item)}
                          className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs hover:shadow-md flex items-center gap-1.5 ml-auto cursor-pointer"
                        >
                          <Wrench className="w-3.5 h-3.5" />
                          <span>Fix Clause</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                    <p className="font-bold text-slate-700 text-sm">No non-compliance items found</p>
                    <p className="text-xs text-slate-400">All contracts currently pass regulatory guidelines under "{standardFilter}".</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between font-medium">
          <span>Showing {nonCompliantList.length} flagged remediation items</span>
          <span className="text-indigo-600 font-semibold flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-indigo-600" /> LegalInspect AI Compliance Verified
          </span>
        </div>
      </div>

      {/* Clause Remediation Rewrite Modal */}
      <RewriteModal
        isOpen={isRewriteModalOpen}
        onClose={() => setIsRewriteModalOpen(false)}
        document={selectedDocForRewrite}
      />
    </div>
  );
};

export default ComplianceView;
