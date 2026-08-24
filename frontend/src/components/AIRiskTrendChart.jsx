import React from 'react';
import {
  ResponsiveContainer,
  Line,
  Area,
  AreaChart,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white p-2.5 rounded-xl text-xs shadow-xl border border-slate-700">
        <p className="font-bold text-slate-300 mb-1">{label}</p>
        <p className="text-emerald-400 font-semibold">Compliance: {payload.find((item) => item.dataKey === 'compliance')?.value ?? 0}%</p>
        <p className="text-rose-400 font-semibold">Risk factor: {payload.find((item) => item.dataKey === 'risk')?.value ?? 0}%</p>
      </div>
    );
  }
  return null;
};

const AIRiskTrendChart = ({ documents = [], getComplianceScore }) => {
  const data = documents.map((doc) => ({
    label: new Date(doc.analyzed_date || doc.uploaded_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    compliance: Number((getComplianceScore ? getComplianceScore(doc) : 0).toFixed(1)),
    risk: Number((100 - (getComplianceScore ? getComplianceScore(doc) : 0)).toFixed(1)),
  })).reverse();
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between h-full">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-base font-bold text-slate-900 tracking-tight">
          AI Risk Trend
        </h2>

        <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Compliance
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-200/60">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            With risks
          </span>
        </div>
      </div>

      {/* Recharts Container */}
      <div className="w-full h-56 relative">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94A3B8', fontSize: 11 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="compliance"
              stroke="#10B981"
              fill="#10B981"
              fillOpacity={0.12}
              strokeWidth={2.5}
            />
            <Line
              type="monotone"
              dataKey="risk"
              stroke="#E11D48"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, fill: '#E11D48' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AIRiskTrendChart;
