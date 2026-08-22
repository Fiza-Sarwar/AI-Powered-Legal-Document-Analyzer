import React from 'react';
import { MoreHorizontal, ArrowUpDown } from 'lucide-react';

const RelevantCasesTable = ({ cases, searchQuery }) => {
  const sampleCases = [
    {
      id: 1,
      case_name: 'Nova Systems Corp',
      jurisdiction: 'UK',
      flag: '🇬🇧',
      year: 2025,
      relevance_score: 93,
      clause_match: 'Clause 5.1',
      outcome: 'Win',
    },
    {
      id: 2,
      case_name: 'Confidentiality Clause Dispute',
      jurisdiction: 'EU',
      flag: '🇪🇺',
      year: 2022,
      relevance_score: 89,
      clause_match: 'Clause 5.2',
      outcome: 'Settled',
    },
    {
      id: 3,
      case_name: 'TechSoft vs. Orion Ltd',
      jurisdiction: 'UK',
      flag: '🇬🇧',
      year: 2024,
      relevance_score: 94,
      clause_match: 'Clause 2.3',
      outcome: 'Win',
    },
    {
      id: 4,
      case_name: 'Clause 2.3 Interpretation',
      jurisdiction: 'US',
      flag: '🇺🇸',
      year: 2023,
      relevance_score: 86,
      clause_match: '-',
      outcome: 'Loss',
    },
    {
      id: 5,
      case_name: 'Helix Innovations Inc',
      jurisdiction: 'EU',
      flag: '🇪🇺',
      year: 2025,
      relevance_score: 88,
      clause_match: 'Clause 7.4',
      outcome: 'Settled',
    },
  ];

  const rawCaseList = cases && cases.length > 0 ? cases : sampleCases;

  // Real-time search filter matching case_name, jurisdiction, or clause_match
  const filteredCases = React.useMemo(() => {
    if (!searchQuery || !searchQuery.trim()) return rawCaseList;
    const q = searchQuery.toLowerCase().trim();
    return rawCaseList.filter(
      (c) =>
        c.case_name?.toLowerCase().includes(q) ||
        c.jurisdiction?.toLowerCase().includes(q) ||
        c.clause_match?.toLowerCase().includes(q) ||
        c.outcome?.toLowerCase().includes(q)
    );
  }, [rawCaseList, searchQuery]);

  const getJurisdictionFlag = (jurisdiction) => {
    switch (jurisdiction?.toUpperCase()) {
      case 'UK':
        return '🇬🇧';
      case 'EU':
        return '🇪🇺';
      case 'US':
      case 'USA':
        return '🇺🇸';
      default:
        return '🌐';
    }
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-slate-900 tracking-tight">
          Relevant Cases
          {searchQuery && (
            <span className="ml-2 text-xs font-normal text-slate-400">
              (Filtered by "{searchQuery}")
            </span>
          )}
        </h2>
        <button className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="text-slate-400 font-semibold border-b border-slate-100">
              <th className="pb-3 pr-4 font-medium whitespace-nowrap">
                <div className="flex items-center gap-1 cursor-pointer hover:text-slate-600">
                  <span>Case Name</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="pb-3 px-4 font-medium whitespace-nowrap">Jurisdiction</th>
              <th className="pb-3 px-4 font-medium whitespace-nowrap">
                <div className="flex items-center gap-1 cursor-pointer hover:text-slate-600">
                  <span>Year</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="pb-3 px-4 font-medium whitespace-nowrap">
                <div className="flex items-center gap-1 cursor-pointer hover:text-slate-600">
                  <span>Relevance</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th className="pb-3 px-4 font-medium whitespace-nowrap">Clause Match</th>
              <th className="pb-3 pl-4 text-right font-medium whitespace-nowrap">Outcome</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredCases.length > 0 ? (
              filteredCases.map((item, idx) => {
                const flag = item.flag || getJurisdictionFlag(item.jurisdiction);
                return (
                  <tr key={item.id || idx} className="hover:bg-slate-50/60 transition-colors group">
                    <td className="py-3.5 pr-4 font-semibold text-slate-900 whitespace-nowrap">
                      {item.case_name}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <span className="text-sm">{flag}</span>
                        <span>{item.jurisdiction}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium whitespace-nowrap">
                      {item.year}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                      {item.relevance_score} %
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-medium whitespace-nowrap">
                      {item.clause_match || '-'}
                    </td>
                    <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                      {item.outcome === 'Win' && (
                        <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200/70">
                          Win
                        </span>
                      )}
                      {item.outcome === 'Settled' && (
                        <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-600 border border-amber-200/70">
                          Settled
                        </span>
                      )}
                      {item.outcome === 'Loss' && (
                        <span className="inline-block px-3 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-600 border border-rose-200/70">
                          Loss
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400 text-xs italic">
                  No precedent cases match search filter "{searchQuery}"
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer */}
      <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400 font-medium flex items-center justify-between">
        <span>Last precedent update: Nov 2025</span>
        {searchQuery && (
          <span className="text-indigo-600 font-semibold">{filteredCases.length} matches found</span>
        )}
      </div>
    </div>
  );
};

export default RelevantCasesTable;
