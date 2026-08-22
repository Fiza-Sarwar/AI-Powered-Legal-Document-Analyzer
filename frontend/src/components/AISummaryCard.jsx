import React from 'react';
import { MoreHorizontal, AlertTriangle, Lightbulb, ArrowRight } from 'lucide-react';

const AISummaryCard = ({ summary, onRewriteClick }) => {
  const data = {
    riskZone: summary?.risk_zone || 'Medium',
    riskScore: summary?.risk_score ?? 2.3,
    clauseType: summary?.clause_type || 'License / IP',
    impact: summary?.impact || 'May affect exclusivity rights',
    recommendation: summary?.recommendation || 'Clarify the term "limited license" or replace with "non-exclusive use right"',
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between">
      {/* Card Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-slate-900 tracking-tight">
          AI Summary
        </h2>
        <button className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Metadata Detail Table / Grid */}
      <div className="space-y-3.5 text-xs mb-5">
        {/* Risk Zone Row */}
        <div className="flex items-center justify-between">
          <span className="text-slate-500 font-medium">Risk Zone:</span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-600 border border-rose-200/70 shadow-2xs">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
            {data.riskZone} {data.riskScore}
          </span>
        </div>

        {/* Clause Type Row */}
        <div className="flex items-center justify-between">
          <span className="text-slate-500 font-medium">Clause Type:</span>
          <span className="text-slate-900 font-semibold">{data.clauseType}</span>
        </div>

        {/* Impact Row */}
        <div className="flex items-start justify-between gap-4">
          <span className="text-slate-500 font-medium shrink-0">Impact:</span>
          <span className="text-slate-900 font-semibold text-right leading-relaxed">{data.impact}</span>
        </div>
      </div>

      {/* Recommendation Box */}
      <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4 mb-5 space-y-1.5">
        <div className="flex items-center gap-2 text-indigo-950 font-bold text-xs">
          <Lightbulb className="w-4 h-4 text-indigo-600" />
          <span>Recommendation</span>
        </div>
        <p className="text-xs text-indigo-900/80 leading-relaxed font-normal">
          {data.recommendation}
        </p>
      </div>

      {/* Action Button */}
      <button
        onClick={onRewriteClick}
        className="relative w-full py-3 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-semibold text-xs transition-all shadow-md shadow-slate-950/10 flex items-center justify-center gap-2 cursor-pointer group"
      >
        <span>See Suggested Rewrite</span>
        {/* Red Notification Dot on Button Edge matching screenshot */}
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white"></span>
      </button>
    </div>
  );
};

export default AISummaryCard;
