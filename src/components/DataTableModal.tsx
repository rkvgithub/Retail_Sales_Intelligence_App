import React, { useState } from 'react';
import { MergedRetailRecord } from '../types/retail';
import { formatCurrency } from '../utils/kpiCalculator';
import { X, Search, Download, FileSpreadsheet } from 'lucide-react';
import { exportToCsv } from '../utils/excelParser';

interface DataTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: MergedRetailRecord[];
}

export const DataTableModal: React.FC<DataTableModalProps> = ({ isOpen, onClose, data }) => {
  if (!isOpen) return null;

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 15;

  const filteredData = data.filter((row) => {
    const term = searchTerm.toLowerCase();
    return (
      row.store_name.toLowerCase().includes(term) ||
      row.store_id.toLowerCase().includes(term) ||
      row.region.toLowerCase().includes(term) ||
      row.city.toLowerCase().includes(term) ||
      row.category.toLowerCase().includes(term) ||
      row.store_format.toLowerCase().includes(term)
    );
  });

  const totalPages = Math.ceil(filteredData.length / pageSize) || 1;
  const pageData = filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleExportFiltered = () => {
    exportToCsv('filtered_retail_weekly_sales.csv', filteredData);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 md:p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-800">
                Raw Merged Sales & Store Master Records
              </h3>
              <p className="text-xs text-slate-500">
                Showing {filteredData.length.toLocaleString()} records based on active filters
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleExportFiltered}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Filtered CSV</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-3 border-b border-slate-100 bg-white">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Filter by Store Name, ID, Region, City, Category..."
              className="w-full border border-slate-300 rounded-lg pl-9 pr-3 py-1.5 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Table Content */}
        <div className="flex-1 overflow-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 text-slate-600 font-bold sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="p-3">Store</th>
                <th className="p-3">Region / City</th>
                <th className="p-3">Format</th>
                <th className="p-3">Week</th>
                <th className="p-3">Category</th>
                <th className="p-3 text-right">Net Sales</th>
                <th className="p-3 text-right">Target</th>
                <th className="p-3 text-right">Ach %</th>
                <th className="p-3 text-right">Return %</th>
                <th className="p-3 text-right">Discount %</th>
                <th className="p-3 text-center">Stockout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {pageData.map((row) => (
                <tr key={row.id} className="hover:bg-indigo-50/30 transition-colors">
                  <td className="p-3">
                    <span className="font-bold text-slate-800 block">{row.store_name}</span>
                    <span className="text-[10px] text-slate-400">{row.store_id}</span>
                  </td>
                  <td className="p-3">
                    <span className="font-medium text-slate-700 block">{row.region}</span>
                    <span className="text-[10px] text-slate-400">{row.city}</span>
                  </td>
                  <td className="p-3 font-medium text-slate-600">{row.store_format}</td>
                  <td className="p-3 font-semibold text-slate-800">Wk {row.week_no}</td>
                  <td className="p-3">
                    <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-medium">
                      {row.category}
                    </span>
                  </td>
                  <td className="p-3 text-right font-bold text-slate-900">{formatCurrency(row.net_sales)}</td>
                  <td className="p-3 text-right text-slate-500">{formatCurrency(row.target_sales)}</td>
                  <td className="p-3 text-right">
                    <span className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                      row.target_achievement >= 100 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {row.target_achievement}%
                    </span>
                  </td>
                  <td className={`p-3 text-right font-medium ${row.return_rate > 4 ? 'text-rose-600 font-bold' : 'text-slate-600'}`}>
                    {row.return_rate}%
                  </td>
                  <td className="p-3 text-right text-slate-600">{row.discount_rate}%</td>
                  <td className="p-3 text-center">
                    {row.stockout_risk ? (
                      <span className="bg-rose-100 text-rose-800 font-bold px-1.5 py-0.5 rounded text-[10px]">
                        Risk
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[10px]">OK</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Modal Footer / Pagination */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span>
            Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({filteredData.length} records)
          </span>

          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 border border-slate-300 rounded hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1 border border-slate-300 rounded hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
