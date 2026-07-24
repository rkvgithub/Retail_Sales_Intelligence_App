import React from 'react';
import { MergedRetailRecord } from '../types/retail';
import { AlertTriangle, PackageX, CheckCircle } from 'lucide-react';

interface StockoutRiskChartProps {
  data: MergedRetailRecord[];
}

export const StockoutRiskChart: React.FC<StockoutRiskChartProps> = ({ data }) => {
  // Aggregate stockouts by category
  const categoryMap = new Map<string, { total: number; stockouts: number }>();

  data.forEach((row) => {
    const cat = row.category || 'General';
    const curr = categoryMap.get(cat) || { total: 0, stockouts: 0 };
    curr.total += 1;
    if (row.stockout_risk) curr.stockouts += 1;
    categoryMap.set(cat, curr);
  });

  const categoryRiskList = Array.from(categoryMap.entries()).map(([category, val]) => ({
    category,
    total: val.total,
    stockouts: val.stockouts,
    riskRate: val.total > 0 ? Number(((val.stockouts / val.total) * 100).toFixed(1)) : 0
  })).sort((a, b) => b.riskRate - a.riskRate);

  const totalStockoutCount = data.filter(d => d.stockout_risk).length;

  return (
    <div className="bg-white rounded-xl shadow-xs border border-slate-200/80 p-4 flex flex-col h-[340px]">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Stockout Risk Analysis</h3>
          <p className="text-[11px] text-slate-400">Inventory depletion & out-of-stock risk by Category</p>
        </div>
        <div className="flex items-center gap-1.5 bg-amber-50 text-amber-700 px-2 py-0.5 rounded border border-amber-200 text-xs font-semibold">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>{totalStockoutCount} SKU Alerts</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {categoryRiskList.map((item) => {
          const isHighRisk = item.riskRate >= 15;

          return (
            <div key={item.category} className="p-2.5 rounded-lg border border-slate-100 bg-slate-50/50">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-slate-800">
                  {item.category}
                </span>
                <span className={`text-xs font-extrabold ${isHighRisk ? 'text-amber-600' : 'text-slate-700'}`}>
                  {item.riskRate}% Risk
                </span>
              </div>

              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isHighRisk ? 'bg-amber-500' : item.riskRate > 5 ? 'bg-indigo-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(item.riskRate * 3, 100)}%` }}
                />
              </div>

              <div className="flex justify-between items-center mt-1 text-[10px] text-slate-400">
                <span>{item.stockouts} stockout incidents recorded</span>
                <span>{item.total} total observations</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
