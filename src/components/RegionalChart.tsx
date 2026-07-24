import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell
} from 'recharts';
import { RegionSummary } from '../types/retail';
import { formatCurrency } from '../utils/kpiCalculator';

interface RegionalChartProps {
  data: RegionSummary[];
}

export const RegionalChart: React.FC<RegionalChartProps> = ({ data }) => {
  const REGION_COLORS: Record<string, string> = {
    North: '#6366f1', // Soft indigo
    West: '#38bdf8',  // Soft sky blue
    Central: '#34d399', // Soft sage emerald
    South: '#fbbf24', // Soft amber
    East: '#fb7185'   // Soft coral rose
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item: RegionSummary = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white p-3 rounded-lg shadow-lg text-xs space-y-1.5 border border-slate-700">
          <div className="flex items-center justify-between border-b border-slate-700 pb-1">
            <span className="font-bold text-indigo-300">{item.region} Region</span>
            <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">
              {item.storesCount} Stores
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-300">Net Sales:</span>
            <span className="font-bold text-white">{formatCurrency(item.netSales)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-300">Target:</span>
            <span className="font-bold text-slate-300">{formatCurrency(item.targetSales)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-300">Achievement:</span>
            <span className={`font-bold ${item.achievement >= 100 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {item.achievement}%
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-300">Return Rate:</span>
            <span className={`font-bold ${item.returnRate > 4 ? 'text-rose-400' : 'text-slate-300'}`}>
              {item.returnRate}%
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-xl shadow-xs border border-slate-200/80 p-4 flex flex-col h-[340px]">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Sales & Target by Region</h3>
          <p className="text-[11px] text-slate-400">Comparing regional revenue contribution across 5 regions</p>
        </div>
        <span className="text-[10px] font-semibold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-100">
          5 Regions
        </span>
      </div>

      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="region"
              tick={{ fontSize: 11, fill: '#475569', fontWeight: 600 }}
              tickLine={false}
              axisLine={{ stroke: '#cbd5e1' }}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="netSales" radius={[6, 6, 0, 0]} maxBarSize={45}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={REGION_COLORS[entry.region] || '#4f46e5'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
