import React, { useState, useMemo } from 'react';
import { 
  RawSalesRecord, 
  StoreMasterRecord, 
  FilterState 
} from './types/retail';
import { 
  DEFAULT_STORE_MASTER, 
  generateSyntheticSalesData 
} from './data/mockData';
import { 
  combineSalesAndStoreMaster, 
  parseExcelOrCsv, 
  exportToCsv 
} from './utils/excelParser';
import { 
  calculateDashboardKPIs, 
  getWeeklyTrendData, 
  getRegionalSummaries, 
  getCategorySummaries, 
  getStoreLeaderboard, 
  generateAutomatedInsights,
  formatCurrency
} from './utils/kpiCalculator';

import { Header } from './components/Header';
import { SidebarFilters } from './components/SidebarFilters';
import { KPICardGrid } from './components/KPICardGrid';
import { WeeklyTrendChart } from './components/WeeklyTrendChart';
import { RegionalChart } from './components/RegionalChart';
import { CategoryChart } from './components/CategoryChart';
import { StoreLeaderboard } from './components/StoreLeaderboard';
import { StockoutRiskChart } from './components/StockoutRiskChart';
import { BusinessInsights } from './components/BusinessInsights';
import { DataTableModal } from './components/DataTableModal';

export default function App() {
  // Initial Synthetic Datasets
  const initialSyntheticData = useMemo(() => generateSyntheticSalesData(), []);

  const [rawSalesList, setRawSalesList] = useState<RawSalesRecord[]>(() => 
    initialSyntheticData.map(d => ({
      store_id: d.store_id,
      week_no: d.week_no,
      date: d.date,
      gross_sales: d.gross_sales,
      net_sales: d.net_sales,
      target_sales: d.target_sales,
      units_sold: d.units_sold,
      transactions_count: d.transactions_count,
      return_amount: d.return_amount,
      discount_amount: d.discount_amount,
      category: d.category,
      stockout_flag: d.stockout_risk,
      stockout_days: d.stockout_days
    }))
  );

  const [storeMasterList, setStoreMasterList] = useState<StoreMasterRecord[]>(DEFAULT_STORE_MASTER);
  const [isCustomDataLoaded, setIsCustomDataLoaded] = useState(false);
  const [salesFileName, setSalesFileName] = useState<string>('');
  const [storesFileName, setStoresFileName] = useState<string>('');
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);

  // Modal Controls
  const [isDataModalOpen, setIsDataModalOpen] = useState(false);

  // Filter State
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    region: 'ALL',
    storeFormat: 'ALL',
    category: 'ALL',
    storeId: 'ALL',
    city: 'ALL',
    weekStart: 1,
    weekEnd: 52,
    selectedWeek: 'ALL',
  });

  const handleFilterChange = (newFilters: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const handleResetFilters = () => {
    setFilters({
      searchQuery: '',
      region: 'ALL',
      storeFormat: 'ALL',
      category: 'ALL',
      storeId: 'ALL',
      city: 'ALL',
      weekStart: 1,
      weekEnd: 52,
      selectedWeek: 'ALL',
    });
  };

  // Upload Handlers
  const handleUploadSalesFile = async (file: File) => {
    try {
      setUploadMessage(`Parsing ${file.name}...`);
      const result = await parseExcelOrCsv<RawSalesRecord>(file, 'sales');
      if (result.data.length > 0) {
        setRawSalesList(result.data);
        setIsCustomDataLoaded(true);
        setSalesFileName(file.name);
        setUploadMessage(`Successfully loaded ${result.totalRows} sales records from ${file.name}`);
        setTimeout(() => setUploadMessage(null), 4000);
      }
    } catch (err: any) {
      alert(`Error parsing sales file: ${err}`);
      setUploadMessage(null);
    }
  };

  const handleUploadStoresFile = async (file: File) => {
    try {
      setUploadMessage(`Parsing ${file.name}...`);
      const result = await parseExcelOrCsv<StoreMasterRecord>(file, 'stores');
      if (result.data.length > 0) {
        setStoreMasterList(result.data);
        setIsCustomDataLoaded(true);
        setStoresFileName(file.name);
        setUploadMessage(`Successfully loaded ${result.totalRows} store master records from ${file.name}`);
        setTimeout(() => setUploadMessage(null), 4000);
      }
    } catch (err: any) {
      alert(`Error parsing stores master file: ${err}`);
      setUploadMessage(null);
    }
  };

  const handleResetData = () => {
    setRawSalesList(
      initialSyntheticData.map(d => ({
        store_id: d.store_id,
        week_no: d.week_no,
        date: d.date,
        gross_sales: d.gross_sales,
        net_sales: d.net_sales,
        target_sales: d.target_sales,
        units_sold: d.units_sold,
        transactions_count: d.transactions_count,
        return_amount: d.return_amount,
        discount_amount: d.discount_amount,
        category: d.category,
        stockout_flag: d.stockout_risk,
        stockout_days: d.stockout_days
      }))
    );
    setStoreMasterList(DEFAULT_STORE_MASTER);
    setIsCustomDataLoaded(false);
    setSalesFileName('');
    setStoresFileName('');
  };

  // Merged Master Records
  const allMergedData = useMemo(() => {
    return combineSalesAndStoreMaster(rawSalesList, storeMasterList);
  }, [rawSalesList, storeMasterList]);

  // Unique Dropdown Options
  const uniqueRegions = useMemo(() => {
    const set = new Set<string>();
    storeMasterList.forEach((s) => {
      if (s.region) set.add(s.region);
    });
    return Array.from(set).sort();
  }, [storeMasterList]);

  const uniqueFormats = useMemo(() => {
    const set = new Set<string>();
    storeMasterList.forEach((s) => {
      if (s.store_format) set.add(s.store_format);
    });
    return Array.from(set).sort();
  }, [storeMasterList]);

  const uniqueCategories = useMemo(() => {
    const set = new Set<string>();
    allMergedData.forEach((d) => {
      if (d.category) set.add(d.category);
    });
    return Array.from(set).sort();
  }, [allMergedData]);

  const uniqueCities = useMemo(() => {
    const set = new Set<string>();
    storeMasterList.forEach((s) => {
      if (s.city) set.add(s.city);
    });
    return Array.from(set).sort();
  }, [storeMasterList]);

  // Filtered Dataset
  const filteredData = useMemo(() => {
    return allMergedData.filter((row) => {
      if (filters.region !== 'ALL' && row.region !== filters.region) return false;
      if (filters.storeFormat !== 'ALL' && row.store_format !== filters.storeFormat) return false;
      if (filters.category !== 'ALL' && row.category !== filters.category) return false;
      if (filters.storeId !== 'ALL' && row.store_id !== filters.storeId) return false;
      if (filters.city !== 'ALL' && row.city !== filters.city) return false;
      if (filters.selectedWeek !== 'ALL' && String(row.week_no) !== filters.selectedWeek) return false;

      if (filters.searchQuery.trim().length > 0) {
        const q = filters.searchQuery.toLowerCase();
        const matchesStore = row.store_name.toLowerCase().includes(q);
        const matchesCity = row.city.toLowerCase().includes(q);
        const matchesCategory = row.category.toLowerCase().includes(q);
        if (!matchesStore && !matchesCity && !matchesCategory) return false;
      }

      return true;
    });
  }, [allMergedData, filters]);

  // Calculations
  const kpis = useMemo(() => calculateDashboardKPIs(filteredData), [filteredData]);
  const weeklyTrend = useMemo(() => getWeeklyTrendData(filteredData), [filteredData]);
  const regionalSummaries = useMemo(() => getRegionalSummaries(filteredData), [filteredData]);
  const categorySummaries = useMemo(() => getCategorySummaries(filteredData), [filteredData]);
  const storeLeaderboard = useMemo(() => getStoreLeaderboard(filteredData), [filteredData]);
  const insights = useMemo(
    () => generateAutomatedInsights(filteredData, regionalSummaries, categorySummaries, storeLeaderboard),
    [filteredData, regionalSummaries, categorySummaries, storeLeaderboard]
  );

  // Export CSV
  const handleExportCsv = () => {
    const exportRows = filteredData.map((d) => ({
      Store_ID: d.store_id,
      Store_Name: d.store_name,
      Region: d.region,
      City: d.city,
      Store_Format: d.store_format,
      Week_No: d.week_no,
      Date: d.date,
      Category: d.category,
      Gross_Sales: d.gross_sales,
      Net_Sales: d.net_sales,
      Target_Sales: d.target_sales,
      Target_Achievement_Pct: d.target_achievement,
      Units_Sold: d.units_sold,
      Transactions_Count: d.transactions_count,
      Return_Amount: d.return_amount,
      Return_Rate_Pct: d.return_rate,
      Discount_Amount: d.discount_amount,
      Discount_Rate_Pct: d.discount_rate,
      Avg_Transaction_Value: d.avg_transaction_value,
      Stockout_Risk: d.stockout_risk ? 'YES' : 'NO'
    }));
    exportToCsv('retail_weekly_sales_export.csv', exportRows);
  };

  const handleExportExecutiveReport = () => {
    const reportText = `RETAIL SALES INTELLIGENCE EXECUTIVE REPORT
==================================================
Date: ${new Date().toLocaleDateString()}
Total Records Filtered: ${filteredData.length.toLocaleString()}

KEY METRICS SUMMARY:
- Net Sales: ${formatCurrency(kpis.totalNetSales)}
- Gross Sales: ${formatCurrency(kpis.totalGrossSales)}
- Target Sales: ${formatCurrency(kpis.totalTargetSales)}
- Target Achievement: ${kpis.overallAchievement}%
- Average Transaction Value: $${kpis.avgTransactionValue.toFixed(2)}
- Total Transactions: ${kpis.totalTransactions.toLocaleString()}
- Return Rate: ${kpis.returnRate}% (${formatCurrency(kpis.totalReturnAmount)})
- Discount Rate: ${kpis.discountRate}% (${formatCurrency(kpis.totalDiscountAmount)})
- Stockout Alert Count: ${kpis.stockoutAlertCount} SKU instances (${kpis.stockoutRiskRate}%)

AUTOMATED REGIONAL INSIGHTS:
- Top Region: ${insights.bestRegion.name} (${insights.bestRegion.achievement}% Target Ach, ${formatCurrency(insights.bestRegion.sales)} Net Revenue)
- Lagging Region: ${insights.worstRegion.name} (${insights.worstRegion.achievement}% Target Ach)
- Top Store: ${insights.bestStore.name} (${insights.bestStore.achievement}%)
- Stores Missing Target: ${insights.storesMissingTargetCount} Stores

KEY ACTION ITEMS:
${insights.keyActionItems.map((item, i) => `${i + 1}. ${item}`).join('\n')}
`;
    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'retail_executive_summary_report.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#F8FAFC] font-sans overflow-hidden">
      {/* Header Navigation */}
      <Header
        totalRecords={allMergedData.length}
        onExportCsv={handleExportCsv}
        onOpenDataModal={() => setIsDataModalOpen(true)}
        onResetData={handleResetData}
        isCustomDataLoaded={isCustomDataLoaded}
      />

      {/* Upload Notification Toast */}
      {uploadMessage && (
        <div className="bg-indigo-600 text-white text-xs font-semibold px-4 py-2 flex items-center justify-between shadow-md z-30">
          <span>{uploadMessage}</span>
          <button onClick={() => setUploadMessage(null)} className="text-white hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Main Container */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Filters */}
        <SidebarFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onResetFilters={handleResetFilters}
          onUploadSalesFile={handleUploadSalesFile}
          onUploadStoresFile={handleUploadStoresFile}
          salesFileName={salesFileName}
          storesFileName={storesFileName}
          storesList={storeMasterList}
          uniqueRegions={uniqueRegions}
          uniqueFormats={uniqueFormats}
          uniqueCategories={uniqueCategories}
          uniqueCities={uniqueCities}
        />

        {/* Workspace Area */}
        <main className="flex-1 p-4 md:p-6 flex flex-col gap-5 overflow-y-auto">
          {/* Top KPI Cards Grid */}
          <KPICardGrid kpis={kpis} filteredCount={filteredData.length} />

          {/* Row 1 Visual Analytics: Trend Chart & Leaderboard */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <WeeklyTrendChart data={weeklyTrend} />
            <StoreLeaderboard data={storeLeaderboard} />
          </div>

          {/* Row 2 Visual Analytics: Regional, Category & Stockout */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <RegionalChart data={regionalSummaries} />
            <CategoryChart data={categorySummaries} />
            <StockoutRiskChart data={filteredData} />
          </div>

          {/* AI Business Insights Banner */}
          <BusinessInsights
            insights={insights}
            onExportReport={handleExportExecutiveReport}
          />
        </main>
      </div>

      {/* Modals */}
      <DataTableModal
        isOpen={isDataModalOpen}
        onClose={() => setIsDataModalOpen(false)}
        data={filteredData}
      />
    </div>
  );
}
