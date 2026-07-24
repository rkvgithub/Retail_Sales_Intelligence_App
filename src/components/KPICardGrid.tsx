import React from 'react';
import { DollarSign, Target, ShoppingBag, RotateCcw, Tag, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';
import { DashboardKPIs } from '../types/retail';
import { formatCurrency, formatPercent } from '../utils/kpiCalculator';

interface KPICardGridProps {
  kpis: DashboardKPIs;
  filteredCount: number;
}

export const KPICardGrid: React.FC<KPICardGridProps> = ({ kpis, filteredCount }) => {
  const isExceedingTarget = kpis.overallAchievement >= 100;
  const isHighReturn = kpis.returnRate > 4.0;
  const isHighStockout = kpis.stockoutAlertCount > 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
      {/* 1. Net Sales */}
      <div className="bg-gradient-to-br from-indigo-50/40 via-white to-white p-4 rounded-xl shadow-xs border border-indigo-100 hover:shadow-md transition-all relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-indigo-500" />
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-xs font-semibold text-slate-600">Net Sales</p>
          <div className="p-1.5 bg-indigo-100/80 text-indigo-700 rounded-lg">
            <DollarSign className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-bold text-slate-900 tracking-tight">
          {formatCurrency(kpis.totalNetSales)}
        </p>
        <div className="flex items-center gap-1 mt-1.5 text-[11px] font-semibold text-emerald-700">
          <TrendingUp className="w-3 h-3" />
          <span>Gross: {formatCurrency(kpis.totalGrossSales)}</span>
        </div>
      </div>

      {/* 2. Target Achievement */}
      <div className="bg-gradient-to-br from-emerald-50/30 via-white to-white p-4 rounded-xl shadow-xs border border-emerald-100 hover:shadow-md transition-all relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-emerald-500" />
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-xs font-semibold text-slate-600">Target Achievement</p>
          <div className={`p-1.5 rounded-lg ${isExceedingTarget ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'}`}>
            <Target className="w-4 h-4" />
          </div>
        </div>
        <div className="flex items-baseline justify-between">
          <p className="text-2xl font-bold text-slate-900 tracking-tight">
            {formatPercent(kpis.overallAchievement)}
          </p>
          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
            isExceedingTarget ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
          }`}>
            {isExceedingTarget ? 'Exceeding' : 'Below Target'}
          </span>
        </div>
        <div className="w-full bg-slate-100 h-1.5 mt-2.5 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isExceedingTarget ? 'bg-emerald-500' : 'bg-indigo-500'
            }`}
            style={{ width: `${Math.min(kpis.overallAchievement, 100)}%` }}
          />
        </div>
      </div>

      {/* 3. Average Transaction Value (ATV) */}
      <div className="bg-gradient-to-br from-sky-50/40 via-white to-white p-4 rounded-xl shadow-xs border border-sky-100 hover:shadow-md transition-all relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-sky-500" />
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-xs font-semibold text-slate-600">Avg Transaction</p>
          <div className="p-1.5 bg-sky-100/80 text-sky-700 rounded-lg">
            <ShoppingBag className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-bold text-slate-900 tracking-tight">
          ${kpis.avgTransactionValue.toFixed(2)}
        </p>
        <p className="text-[11px] text-slate-500 mt-1.5 font-medium">
          {kpis.totalTransactions.toLocaleString()} total orders
        </p>
      </div>

      {/* 4. Return Rate */}
      <div className="bg-gradient-to-br from-rose-50/30 via-white to-white p-4 rounded-xl shadow-xs border border-rose-100 hover:shadow-md transition-all relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-rose-400" />
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-xs font-semibold text-slate-600">Return Rate</p>
          <div className={`p-1.5 rounded-lg ${isHighReturn ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
            <RotateCcw className="w-4 h-4" />
          </div>
        </div>
        <p className={`text-2xl font-bold tracking-tight ${isHighReturn ? 'text-rose-600' : 'text-slate-900'}`}>
          {formatPercent(kpis.returnRate)}
        </p>
        <p className="text-[11px] text-slate-500 mt-1.5 flex items-center justify-between font-medium">
          <span>Bench: &lt;4.0%</span>
          <span className="font-semibold text-slate-700">{formatCurrency(kpis.totalReturnAmount)}</span>
        </p>
      </div>

      {/* 5. Discount Rate */}
      <div className="bg-gradient-to-br from-purple-50/40 via-white to-white p-4 rounded-xl shadow-xs border border-purple-100 hover:shadow-md transition-all relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-purple-500" />
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-xs font-semibold text-slate-600">Discount Rate</p>
          <div className="p-1.5 bg-purple-100/80 text-purple-700 rounded-lg">
            <Tag className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-bold text-slate-900 tracking-tight">
          {formatPercent(kpis.discountRate)}
        </p>
        <p className="text-[11px] text-slate-500 mt-1.5 font-medium">
          Total: {formatCurrency(kpis.totalDiscountAmount)}
        </p>
      </div>

      {/* 6. Stockout Risk */}
      <div className="bg-gradient-to-br from-amber-50/40 via-white to-white p-4 rounded-xl shadow-xs border border-amber-100 hover:shadow-md transition-all relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-amber-500" />
        <div className="flex items-center justify-between mb-1.5">
          <p className="text-xs font-semibold text-slate-600">Stockout Risk</p>
          <div className={`p-1.5 rounded-lg ${isHighStockout ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
            <AlertTriangle className="w-4 h-4" />
          </div>
        </div>
        <p className={`text-2xl font-bold tracking-tight ${isHighStockout ? 'text-amber-700' : 'text-slate-900'}`}>
          {kpis.stockoutAlertCount} <span className="text-xs font-semibold text-slate-500">Alerts</span>
        </p>
        <p className="text-[11px] text-slate-500 mt-1.5 font-medium">
          {kpis.stockoutRiskRate}% of filter scope
        </p>
      </div>
    </div>
  );
};
