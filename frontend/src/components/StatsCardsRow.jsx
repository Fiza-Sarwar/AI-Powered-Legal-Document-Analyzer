import React from 'react';
import { FileStack, FileText, AlertTriangle, ShieldCheck } from 'lucide-react';

const StatsCardsRow = ({ stats }) => {
  const metrics = [
    {
      id: 'documents', title: 'Total Documents Processed', value: stats?.total_documents ?? 0, icon: FileStack,
    },
    {
      id: 'pages', title: 'Total Pages Analyzed', value: stats?.total_pages ?? 0, icon: FileText,
    },
    {
      id: 'risks', title: 'High Risk Contracts', value: stats?.high_risk_contracts ?? 0, icon: AlertTriangle,
    },
    {
      id: 'compliance', title: 'Average Compliance Score', value: `${(stats?.average_compliance ?? 0).toFixed(1)}%`, icon: ShieldCheck,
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

            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCardsRow;
