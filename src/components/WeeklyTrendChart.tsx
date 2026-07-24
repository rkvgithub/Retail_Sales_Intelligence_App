import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import { formatCurrency } from '../utils/kpiCalculator';

interface WeeklyTrendChartProps {
  data: { week: number; netSales: number; targetSales: number; returnAmount: number }[];
}

export const WeeklyTrendChart: React.FC<WeeklyTrendChartProps> = ({ data }) => {
  const formattedData = data.map((d) => ({
    weekLabel: `Wk ${d.week < 10 ? '0' + d.week : d.week}`,
    netSales: d.netSales,
    targetSales: d.targetSales,
    gap: d.netSales - d.targetSales
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const net = payload[0]?.value || 0;
      const target = payload[1]?.value || 0;
      const ach = target > 0 ? ((net / target) * 100).toFixed(1) : '0';
      return (
        <div className="bg-slate-900 text-white p-3 rounded-lg shadow-lg text-xs space-y-1 border border-slate-700">
          <p className="font-bold text-indigo-300 border-b border-slate-700 pb-1 mb-1">
            {label}
          </p>
          <div className="flex justify-between gap-4">
            <span className="text-slate-300">Net Sales:</span>
            <span className="font-bold text-white">{formatCurrency(net)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-300">Target:</span>
            <span className="font-bold text-slate-300">{formatCurrency(target)}</span>
          </div>
          <div className="flex justify-between gap-4 pt-1 border-t border-slate-800">
            <span className="text-slate-300">Achievement:</span>
            <span className={`font-bold ${Number(ach) >= 100 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {ach}%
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
          <h3 className="text-sm font-bold text-slate-800">Weekly Sales Trend vs Target</h3>
          <p className="text-[11px] text-slate-400">Weekly Net Revenue ($) overlaid with target line</p>
        </div>
        <div className="flex items-center gap-3 text-xs font-medium">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 bg-indigo-600 rounded-xs inline-block" />
            <span className="text-slate-600">Net Sales</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-rose-500 inline-block" />
            <span className="text-slate-600">Target Line</span>
          </div>
        </div>
      </div>

      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={formattedData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#818cf8" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#818cf8" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis
              dataKey="weekLabel"
              tick={{ fontSize: 10, fill: '#64748b' }}
              tickLine={false}
              axisLine={{ stroke: '#cbd5e1' }}
              interval={data.length > 20 ? 3 : 0}
            />
            <YAxis
              tick={{ fontSize: 10, fill: '#64748b' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="netSales"
              name="Net Sales"
              stroke="#6366f1"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#salesGrad)"
            />
            <Line
              type="monotone"
              dataKey="targetSales"
              name="Target Sales"
              stroke="#fb7185"
              strokeWidth={2}
              strokeDasharray="4 4"
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
