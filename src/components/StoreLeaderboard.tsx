import React, { useState } from 'react';
import { StoreLeaderboardItem } from '../types/retail';
import { formatCurrency } from '../utils/kpiCalculator';
import { Trophy, AlertCircle, ArrowUpRight, ArrowDownRight, MapPin } from 'lucide-react';

interface StoreLeaderboardProps {
  data: StoreLeaderboardItem[];
}

export const StoreLeaderboard: React.FC<StoreLeaderboardProps> = ({ data }) => {
  const [tab, setTab] = useState<'top' | 'bottom' | 'all'>('top');

  const topStores = [...data].sort((a, b) => b.achievement - a.achievement).slice(0, 5);
  const bottomStores = [...data].sort((a, b) => a.achievement - b.achievement).slice(0, 5);
  const displayStores = tab === 'top' ? topStores : tab === 'bottom' ? bottomStores : data.slice(0, 10);

  return (
    <div className="bg-white rounded-xl shadow-xs border border-slate-200/80 p-4 flex flex-col h-[340px]">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Store Performance Leaderboard</h3>
          <p className="text-[11px] text-slate-400">Ranked by Target Achievement %</p>
        </div>

        <div className="flex items-center bg-slate-100 p-0.5 rounded-lg text-xs font-semibold">
          <button
            onClick={() => setTab('top')}
            className={`px-2.5 py-1 rounded-md transition-all ${
              tab === 'top' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Top 5
          </button>
          <button
            onClick={() => setTab('bottom')}
            className={`px-2.5 py-1 rounded-md transition-all ${
              tab === 'bottom' ? 'bg-white text-rose-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bottom 5
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {displayStores.map((item, index) => {
          const rankNumber = tab === 'bottom' ? data.length - 4 + index : index + 1;
          const isExceeding = item.achievement >= 100;
          const isCritical = item.achievement < 90;

          return (
            <div
              key={item.store_id}
              className="p-2.5 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-slate-200 transition-all flex items-center gap-3"
            >
              <div className="w-6 text-center flex-shrink-0">
                <span className={`text-xs font-bold ${index < 3 && tab === 'top' ? 'text-indigo-600' : 'text-slate-400'}`}>
                  {rankNumber < 10 ? `0${rankNumber}` : rankNumber}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-bold text-slate-800 truncate">
                      {item.store_name}
                    </span>
                    <span className="text-[10px] text-slate-500 bg-slate-200/60 px-1.5 py-0.2 rounded font-medium truncate">
                      {item.region} • {item.store_format}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-slate-800">
                      {item.achievement}%
                    </span>
                  </div>
                </div>

                <div className="w-full bg-slate-200/70 h-1.5 rounded-full overflow-hidden flex items-center">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isExceeding ? 'bg-emerald-500' : isCritical ? 'bg-amber-500' : 'bg-indigo-500'
                    }`}
                    style={{ width: `${Math.min(item.achievement, 100)}%` }}
                  />
                </div>

                <div className="flex justify-between items-center mt-1 text-[10px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-2.5 h-2.5 text-slate-400" />
                    {item.city}
                  </span>
                  <span>
                    Sales: <strong>{formatCurrency(item.netSales)}</strong> / Target: {formatCurrency(item.targetSales)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
