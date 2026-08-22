import React from 'react';
import { ArrowUpRight, TrendingUp, AlertTriangle, ShieldCheck, FileText, Scale } from 'lucide-react';

const StatsCardsRow = ({ stats }) => {
  // Default metrics matching screenshot if stats prop is not provided or partial
  const metrics = [
    {
      id: 'pages',
      title: 'Pages Analyzed',
      value: stats?.pages_count ?? 47,
      badgeText: '+6 pages',
      badgeType: 'positive',
      icon: FileText,
    },
    {
      id: 'precedents',
      title: 'Relevant Precedents',
      value: stats?.precedents_count ?? 12,
      badgeText: '+3 cases',
      badgeType: 'neutral',
      icon: Scale,
    },
    {
      id: 'risks',
      title: 'Identified Risks',
      value: stats?.identified_risks_count ?? 5,
      badgeText: '+2 this week',
      badgeType: 'warning',
      icon: AlertTriangle,
    },
    {
      id: 'confidence',
      title: 'AI Confidence',
      value: `${stats?.ai_confidence ?? 92}%`,
      badgeText: '+4%',
      badgeType: 'positive',
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 mb-6">
      {metrics.map((item) => {
        return (
          <div
            key={item.id}
            className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
          >
            <div className="text-slate-500 text-xs font-semibold tracking-wide">
              {item.title}
            </div>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {item.value}
              </span>

              {/* Badge Pills matching screenshot */}
              {item.badgeType === 'positive' && (
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-600 border border-emerald-200/60">
                  <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold">
                    +
                  </span>
                  {item.badgeText}
                </span>
              )}

              {item.badgeType === 'neutral' && (
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-200/60">
                  <span className="w-3.5 h-3.5 rounded-full bg-rose-500 text-white flex items-center justify-center text-[10px] font-bold">
                    +
                  </span>
                  {item.badgeText}
                </span>
              )}

              {item.badgeType === 'warning' && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/60">
                  <span className="w-3.5 h-3.5 rounded-full bg-amber-500 text-white flex items-center justify-center text-[10px] font-bold">
                    +
                  </span>
                  {item.badgeText}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCardsRow;
