import React, { useRef } from 'react';
import { Upload, Filter, RotateCcw, FileSpreadsheet, Search, CheckCircle2, AlertCircle } from 'lucide-react';
import { FilterState, StoreMasterRecord } from '../types/retail';

interface SidebarFiltersProps {
  filters: FilterState;
  onFilterChange: (newFilters: Partial<FilterState>) => void;
  onResetFilters: () => void;
  onUploadSalesFile: (file: File) => void;
  onUploadStoresFile: (file: File) => void;
  salesFileName?: string;
  storesFileName?: string;
  storesList: StoreMasterRecord[];
  uniqueRegions: string[];
  uniqueFormats: string[];
  uniqueCategories: string[];
  uniqueCities: string[];
}

export const SidebarFilters: React.FC<SidebarFiltersProps> = ({
  filters,
  onFilterChange,
  onResetFilters,
  onUploadSalesFile,
  onUploadStoresFile,
  salesFileName,
  storesFileName,
  storesList,
  uniqueRegions,
  uniqueFormats,
  uniqueCategories,
  uniqueCities,
}) => {
  const salesInputRef = useRef<HTMLInputElement>(null);
  const storesInputRef = useRef<HTMLInputElement>(null);

  const handleSalesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUploadSalesFile(e.target.files[0]);
    }
  };

  const handleStoresUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUploadStoresFile(e.target.files[0]);
    }
  };

  const filteredStoresList = storesList.filter((s) => {
    if (filters.region !== 'ALL' && s.region !== filters.region) return false;
    if (filters.storeFormat !== 'ALL' && s.store_format !== filters.storeFormat) return false;
    if (filters.city !== 'ALL' && s.city !== filters.city) return false;
    return true;
  });

  return (
    <aside className="w-full lg:w-72 bg-white border-r border-slate-200 p-4 md:p-5 flex flex-col gap-5 flex-shrink-0 overflow-y-auto max-h-full">
      {/* 1. Data Integration Section */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Data Integration
          </h3>
          <span className="text-[10px] text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded">
            Step 1
          </span>
        </div>

        <div className="space-y-2.5">
          {/* Sales File Upload */}
          <input
            type="file"
            ref={salesInputRef}
            onChange={handleSalesUpload}
            accept=".xlsx,.xls,.csv"
            className="hidden"
          />
          <div
            onClick={() => salesInputRef.current?.click()}
            className="p-3 border-2 border-dashed border-indigo-200/90 hover:border-indigo-400 rounded-xl cursor-pointer bg-indigo-50/40 hover:bg-indigo-50/80 transition-all group"
          >
            <div className="flex items-start gap-2.5">
              <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg group-hover:scale-105 transition-transform">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">
                    Upload Sales Data
                  </span>
                  {salesFileName ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Upload className="w-3.5 h-3.5 text-indigo-400" />
                  )}
                </div>
                <span className="text-[10px] text-slate-500 block truncate mt-0.5">
                  {salesFileName || 'retail_weekly_sales.xlsx'}
                </span>
              </div>
            </div>
          </div>

          {/* Store Master File Upload */}
          <input
            type="file"
            ref={storesInputRef}
            onChange={handleStoresUpload}
            accept=".xlsx,.xls,.csv"
            className="hidden"
          />
          <div
            onClick={() => storesInputRef.current?.click()}
            className="p-3 border-2 border-dashed border-emerald-200/90 hover:border-emerald-400 rounded-xl cursor-pointer bg-emerald-50/40 hover:bg-emerald-50/80 transition-all group"
          >
            <div className="flex items-start gap-2.5">
              <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg group-hover:scale-105 transition-transform">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800 group-hover:text-emerald-600 transition-colors">
                    Upload Store Master
                  </span>
                  {storesFileName ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Upload className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                </div>
                <span className="text-[10px] text-slate-500 block truncate mt-0.5">
                  {storesFileName || 'store_master.xlsx'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <hr className="border-slate-100" />

      {/* 2. Interactive Filters Section */}
      <section className="flex-1 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-indigo-600" />
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Filters & Controls
            </h3>
          </div>
          <button
            onClick={onResetFilters}
            className="text-[11px] text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1 hover:underline"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) => onFilterChange({ searchQuery: e.target.value })}
            placeholder="Search store, city..."
            className="w-full border border-slate-300 rounded-lg pl-8 pr-2.5 py-1.5 text-xs bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>

        <div className="space-y-3">
          {/* Region */}
          <div>
            <label className="text-[11px] font-semibold text-slate-600 mb-1 block">
              Region
            </label>
            <select
              value={filters.region}
              onChange={(e) => onFilterChange({ region: e.target.value, storeId: 'ALL' })}
              className="w-full border border-slate-300 rounded-lg p-1.5 text-xs bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="ALL">All 5 Regions</option>
              {uniqueRegions.map((reg) => (
                <option key={reg} value={reg}>
                  {reg} Region
                </option>
              ))}
            </select>
          </div>

          {/* Store Format */}
          <div>
            <label className="text-[11px] font-semibold text-slate-600 mb-1 block">
              Store Format
            </label>
            <select
              value={filters.storeFormat}
              onChange={(e) => onFilterChange({ storeFormat: e.target.value })}
              className="w-full border border-slate-300 rounded-lg p-1.5 text-xs bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="ALL">All Store Formats</option>
              {uniqueFormats.map((fmt) => (
                <option key={fmt} value={fmt}>
                  {fmt}
                </option>
              ))}
            </select>
          </div>

          {/* Category */}
          <div>
            <label className="text-[11px] font-semibold text-slate-600 mb-1 block">
              Product Category
            </label>
            <select
              value={filters.category}
              onChange={(e) => onFilterChange({ category: e.target.value })}
              className="w-full border border-slate-300 rounded-lg p-1.5 text-xs bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="ALL">All Categories</option>
              {uniqueCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Store Selector */}
          <div>
            <label className="text-[11px] font-semibold text-slate-600 mb-1 block">
              Store ({filteredStoresList.length} Available)
            </label>
            <select
              value={filters.storeId}
              onChange={(e) => onFilterChange({ storeId: e.target.value })}
              className="w-full border border-slate-300 rounded-lg p-1.5 text-xs bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="ALL">All Stores</option>
              {filteredStoresList.map((st) => (
                <option key={st.store_id} value={st.store_id}>
                  {st.store_name} ({st.city})
                </option>
              ))}
            </select>
          </div>

          {/* City Selector */}
          <div>
            <label className="text-[11px] font-semibold text-slate-600 mb-1 block">
              City
            </label>
            <select
              value={filters.city}
              onChange={(e) => onFilterChange({ city: e.target.value })}
              className="w-full border border-slate-300 rounded-lg p-1.5 text-xs bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="ALL">All Cities</option>
              {uniqueCities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          {/* Specific Week */}
          <div>
            <label className="text-[11px] font-semibold text-slate-600 mb-1 block">
              Time Period (Week)
            </label>
            <select
              value={filters.selectedWeek}
              onChange={(e) => onFilterChange({ selectedWeek: e.target.value })}
              className="w-full border border-slate-300 rounded-lg p-1.5 text-xs bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            >
              <option value="ALL">Full Year (Weeks 1-52)</option>
              {Array.from({ length: 52 }, (_, i) => i + 1).map((w) => (
                <option key={w} value={String(w)}>
                  Week {w < 10 ? `0${w}` : w}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>
    </aside>
  );
};
