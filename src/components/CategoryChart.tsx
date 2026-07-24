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
import { CategorySummary } from '../types/retail';
import { formatCurrency } from '../utils/kpiCalculator';

interface CategoryChartProps {
  data: CategorySummary[];
}

export const CategoryChart: React.FC<CategoryChartProps> = ({ data }) => {
  const CATEGORY_COLORS = ['#6366f1', '#38bdf8', '#34d399', '#fbbf24', '#f472b6'];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item: CategorySummary = payload[0].payload;
      return (
        <div className="bg-slate-900 text-white p-3 rounded-lg shadow-lg text-xs space-y-1.5 border border-slate-700">
          <p className="font-bold text-indigo-300 border-b border-slate-700 pb-1">
            {item.category}
          </p>
          <div className="flex justify-between gap-4">
            <span className="text-slate-300">Net Sales:</span>
            <span className="font-bold text-white">{formatCurrency(item.netSales)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-300">Units Sold:</span>
            <span className="font-bold text-slate-300">{item.unitsSold.toLocaleString()}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-300">Return Rate:</span>
            <span className={`font-bold ${item.returnRate > 4 ? 'text-rose-400 font-extrabold' : 'text-emerald-400'}`}>
              {item.returnRate}% {item.returnRate > 4 && '(High Risk)'}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-slate-300">Stockouts:</span>
            <span className="font-bold text-amber-400">{item.stockoutCount} SKUs</span>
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
          <h3 className="text-sm font-bold text-slate-800">Category Sales & Performance</h3>
          <p className="text-[11px] text-slate-400">Revenue and quality profile across product categories</p>
        </div>
        <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">
          Product Categories
        </span>
      </div>

      <div className="flex-1 w-full min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            layout="vertical"
            data={data}
            margin={{ top: 10, right: 20, left: 20, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
            <XAxis
              type="number"
              tick={{ fontSize: 10, fill: '#64748b' }}
              tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              axisLine={{ stroke: '#cbd5e1' }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="category"
              tick={{ fontSize: 10, fill: '#334155', fontWeight: 600 }}
              tickLine={false}
              axisLine={false}
              width={110}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="netSales" radius={[0, 6, 6, 0]} maxBarSize={22}>
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
