export interface RawSalesRecord {
  store_id: string;
  week_no: number;
  date?: string;
  region_id?: string;
  region?: string;
  city?: string;
  category_id?: string;
  category?: string;
  gross_sales: number;
  net_sales: number;
  target_sales: number;
  units_sold: number;
  transactions_count: number;
  return_amount: number;
  discount_amount: number;
  stockout_flag?: number | boolean | string;
  stockout_days?: number;
}

export interface StoreMasterRecord {
  store_id: string;
  store_name: string;
  region: string;
  city: string;
  store_format: 'Hypermarket' | 'Supermarket' | 'Express' | 'Boutique' | 'Department Store' | string;
}

export interface MergedRetailRecord {
  id: string;
  store_id: string;
  store_name: string;
  week_no: number;
  date: string;
  region: string;
  city: string;
  store_format: string;
  category: string;
  gross_sales: number;
  net_sales: number;
  target_sales: number;
  units_sold: number;
  transactions_count: number;
  return_amount: number;
  discount_amount: number;
  discount_rate: number; // (discount_amount / gross_sales) * 100
  return_rate: number; // (return_amount / net_sales) * 100
  target_achievement: number; // (net_sales / target_sales) * 100
  avg_transaction_value: number; // net_sales / transactions_count
  stockout_risk: boolean;
  stockout_days: number;
}

export interface FilterState {
  searchQuery: string;
  region: string;
  storeFormat: string;
  category: string;
  storeId: string;
  city: string;
  weekStart: number;
  weekEnd: number;
  selectedWeek: string; // 'ALL' or specific week string
}

export interface DashboardKPIs {
  totalGrossSales: number;
  totalNetSales: number;
  totalTargetSales: number;
  overallAchievement: number;
  avgTransactionValue: number;
  totalTransactions: number;
  totalUnitsSold: number;
  totalReturnAmount: number;
  returnRate: number;
  totalDiscountAmount: number;
  discountRate: number;
  stockoutRiskRate: number;
  stockoutAlertCount: number;
}

export interface RegionSummary {
  region: string;
  netSales: number;
  targetSales: number;
  achievement: number;
  returnRate: number;
  discountRate: number;
  storesCount: number;
}

export interface CategorySummary {
  category: string;
  netSales: number;
  targetSales: number;
  unitsSold: number;
  returnRate: number;
  stockoutCount: number;
}

export interface StoreLeaderboardItem {
  store_id: string;
  store_name: string;
  region: string;
  city: string;
  store_format: string;
  netSales: number;
  targetSales: number;
  achievement: number;
  returnRate: number;
  status: 'Exceeding Target' | 'On Track' | 'At Risk' | 'Critical Failure';
}

export interface InsightSummary {
  bestRegion: { name: string; sales: number; achievement: number };
  worstRegion: { name: string; sales: number; achievement: number };
  bestStore: { name: string; region: string; achievement: number };
  worstStore: { name: string; region: string; achievement: number };
  storesMissingTargetCount: number;
  highReturnCategories: { category: string; rate: number }[];
  stockoutAlertsCount: number;
  keyActionItems: string[];
}
