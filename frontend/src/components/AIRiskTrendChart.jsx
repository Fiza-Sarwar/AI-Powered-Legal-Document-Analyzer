import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

const data = [
  { month: 'Jan', analyzed: 15, risks: 20 },
  { month: 'Feb', analyzed: 22, risks: 11 },
  { month: 'Mar', analyzed: 18, risks: 26 },
  { month: 'Apr', analyzed: 33, risks: 12 },
  { month: 'May', analyzed: 25, risks: 15 },
  { month: 'Jun', analyzed: 32, risks: 8 },
  { month: 'Jul', analyzed: 38, risks: 20 },
  { month: 'Aug', analyzed: 27, risks: 7 },
  { month: 'Sep', analyzed: 33, risks: 23 },
  { month: 'Oct', analyzed: 24, risks: 11 },
  { month: 'Nov', analyzed: 34, risks: 21 },
  { month: 'Dec', analyzed: 37, risks: 15 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 text-white p-2.5 rounded-xl text-xs shadow-xl border border-slate-700">
        <p className="font-bold text-slate-300 mb-1">{label}</p>
        <p className="text-cyan-400 font-semibold">Analyzed: {payload[0]?.value}</p>
        <p className="text-rose-400 font-semibold">Risks Exposure: {payload[1]?.value}%</p>
      </div>
    );
  }
  return null;
};

const AIRiskTrendChart = () => {
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between h-full">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-base font-bold text-slate-900 tracking-tight">
          AI Risk Trend
        </h2>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200/60">
            <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
            Documents analyzed
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 border border-rose-200/60">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
            With risks
          </span>
        </div>
      </div>

      {/* Recharts Container */}
      <div className="w-full h-56 relative">
        {/* Risk Exposure Badge matching screenshot */}
        <div className="absolute top-10 left-[55%] z-10 -translate-x-1/2 bg-rose-500/10 border border-rose-500/30 text-rose-600 text-[11px] font-bold px-2.5 py-1 rounded-full backdrop-blur-xs shadow-2xs pointer-events-none">
          Risk exposure: 25%
        </div>

        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94A3B8', fontSize: 11 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94A3B8', fontSize: 11 }}
              domain={[0, 40]}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="analyzed"
              stroke="#0284C7"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, fill: '#0284C7' }}
            />
            <Line
              type="monotone"
              dataKey="risks"
              stroke="#E11D48"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, fill: '#E11D48' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AIRiskTrendChart;
