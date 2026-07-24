import React, { useState } from 'react';
import { Lightbulb, AlertCircle, TrendingUp, Sparkles, Download, CheckCircle } from 'lucide-react';
import { InsightSummary } from '../types/retail';
import { formatCurrency } from '../utils/kpiCalculator';

interface BusinessInsightsProps {
  insights: InsightSummary;
  onExportReport: () => void;
}

export const BusinessInsights: React.FC<BusinessInsightsProps> = ({ insights, onExportReport }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const text = `RETAIL SALES INTELLIGENCE EXECUTIVE SUMMARY
===========================================
Best Region: ${insights.bestRegion.name} (${insights.bestRegion.achievement}% Target Achievement, ${formatCurrency(insights.bestRegion.sales)} Revenue)
Lagging Region: ${insights.worstRegion.name} (${insights.worstRegion.achievement}% Target Achievement)
Top Store: ${insights.bestStore.name} (${insights.bestStore.achievement}% Target Achievement)
Stores Below Target: ${insights.storesMissingTargetCount} Stores
Stockout Alerts: ${insights.stockoutAlertsCount} SKUs/Store Instances
High Return Categories: ${insights.highReturnCategories.map(c => `${c.category} (${c.rate}%)`).join(', ') || 'None'}

RECOMMENDED ACTION ITEMS:
${insights.keyActionItems.map((item, i) => `${i + 1}. ${item}`).join('\n')}
`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="bg-slate-900 rounded-xl p-5 text-white shadow-lg border border-slate-800 flex flex-col md:flex-row items-start md:items-center gap-6">
      <div className="flex-shrink-0 flex items-center gap-3">
        <div className="bg-indigo-500/20 p-3 rounded-full border border-indigo-400/30 flex items-center justify-center">
          <Sparkles className="w-6 h-6 text-indigo-300" />
        </div>
        <div className="md:hidden">
          <h4 className="text-sm font-bold text-indigo-300 uppercase tracking-widest">
            AI Business Insight Summary
          </h4>
          <p className="text-xs text-slate-400">Automated executive intelligence engine</p>
        </div>
      </div>

      <div className="flex-1 min-w-0 space-y-2">
        <div className="hidden md:flex items-center justify-between">
          <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-widest flex items-center gap-2">
            AI Business Insight Summary
            <span className="bg-indigo-500/30 text-indigo-200 text-[10px] px-2 py-0.5 rounded-full font-medium border border-indigo-400/20">
              Live Analysis
            </span>
          </h4>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="text-xs text-slate-300 hover:text-white px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700"
            >
              {copied ? 'Copied!' : 'Copy Text'}
            </button>
            <button
              onClick={onExportReport}
              className="text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 px-3 py-1 rounded-lg transition-colors flex items-center gap-1 shadow-xs"
            >
              <Download className="w-3 h-3" />
              Download Report
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
          <div className="space-y-1">
            <p className="leading-relaxed">
              <strong className="text-white font-semibold">Opportunity:</strong>{' '}
              <span className="text-indigo-200">{insights.bestRegion.name} Region</span> is leading overall growth at{' '}
              <span className="text-emerald-400 font-bold">{insights.bestRegion.achievement}%</span> target achievement with top performing store{' '}
              <span className="text-white font-semibold">{insights.bestStore.name}</span>.
            </p>
            {insights.highReturnCategories.length > 0 && (
              <p className="leading-relaxed text-slate-300">
                <strong className="text-rose-300 font-semibold">Quality Control:</strong> High return rates detected in{' '}
                <span className="text-rose-400 font-bold">
                  {insights.highReturnCategories.map(c => `${c.category} (${c.rate}%)`).join(', ')}
                </span>
                . Immediate supplier review advised.
              </p>
            )}
          </div>

          <div className="space-y-1">
            <p className="leading-relaxed">
              <strong className="text-white font-semibold">Risk Alert:</strong>{' '}
              <span className="text-amber-300 font-semibold">{insights.storesMissingTargetCount} stores</span> are underperforming their revenue target. Lagging region is{' '}
              <span className="text-amber-400 font-bold">{insights.worstRegion.name}</span> ({insights.worstRegion.achievement}% target).
            </p>
            <p className="leading-relaxed">
              <strong className="text-white font-semibold">Stockout Warning:</strong>{' '}
              <span className="text-amber-400 font-bold">{insights.stockoutAlertsCount} stockout instances</span> recorded. Expedite replenishment for fast-moving SKUs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
