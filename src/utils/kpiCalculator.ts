import { 
  MergedRetailRecord, 
  DashboardKPIs, 
  RegionSummary, 
  CategorySummary, 
  StoreLeaderboardItem, 
  InsightSummary 
} from '../types/retail';

export function calculateDashboardKPIs(data: MergedRetailRecord[]): DashboardKPIs {
  if (!data || data.length === 0) {
    return {
      totalGrossSales: 0,
      totalNetSales: 0,
      totalTargetSales: 0,
      overallAchievement: 0,
      avgTransactionValue: 0,
      totalTransactions: 0,
      totalUnitsSold: 0,
      totalReturnAmount: 0,
      returnRate: 0,
      totalDiscountAmount: 0,
      discountRate: 0,
      stockoutRiskRate: 0,
      stockoutAlertCount: 0,
    };
  }

  let gross = 0;
  let net = 0;
  let target = 0;
  let tx = 0;
  let units = 0;
  let returns = 0;
  let discounts = 0;
  let stockoutCount = 0;

  data.forEach((row) => {
    gross += row.gross_sales;
    net += row.net_sales;
    target += row.target_sales;
    tx += row.transactions_count;
    units += row.units_sold;
    returns += row.return_amount;
    discounts += row.discount_amount;
    if (row.stockout_risk) stockoutCount++;
  });

  const overallAchievement = target > 0 ? Number(((net / target) * 100).toFixed(2)) : 0;
  const avgTransactionValue = tx > 0 ? Number((net / tx).toFixed(2)) : 0;
  const returnRate = net > 0 ? Number(((returns / net) * 100).toFixed(2)) : 0;
  const discountRate = gross > 0 ? Number(((discounts / gross) * 100).toFixed(2)) : 0;
  const stockoutRiskRate = Number(((stockoutCount / data.length) * 100).toFixed(1));

  return {
    totalGrossSales: gross,
    totalNetSales: net,
    totalTargetSales: target,
    overallAchievement,
    avgTransactionValue,
    totalTransactions: tx,
    totalUnitsSold: units,
    totalReturnAmount: returns,
    returnRate,
    totalDiscountAmount: discounts,
    discountRate,
    stockoutRiskRate,
    stockoutAlertCount: stockoutCount,
  };
}

export function getWeeklyTrendData(data: MergedRetailRecord[]) {
  const map = new Map<number, { week: number; netSales: number; targetSales: number; returnAmount: number }>();

  data.forEach((row) => {
    const existing = map.get(row.week_no) || { week: row.week_no, netSales: 0, targetSales: 0, returnAmount: 0 };
    existing.netSales += row.net_sales;
    existing.targetSales += row.target_sales;
    existing.returnAmount += row.return_amount;
    map.set(row.week_no, existing);
  });

  return Array.from(map.values()).sort((a, b) => a.week - b.week);
}

export function getRegionalSummaries(data: MergedRetailRecord[]): RegionSummary[] {
  const map = new Map<string, {
    netSales: number;
    targetSales: number;
    returnAmount: number;
    discountAmount: number;
    grossSales: number;
    stores: Set<string>;
  }>();

  data.forEach((row) => {
    const reg = row.region || 'Unassigned';
    const curr = map.get(reg) || {
      netSales: 0,
      targetSales: 0,
      returnAmount: 0,
      discountAmount: 0,
      grossSales: 0,
      stores: new Set<string>()
    };
    curr.netSales += row.net_sales;
    curr.targetSales += row.target_sales;
    curr.returnAmount += row.return_amount;
    curr.discountAmount += row.discount_amount;
    curr.grossSales += row.gross_sales;
    curr.stores.add(row.store_id);
    map.set(reg, curr);
  });

  return Array.from(map.entries()).map(([region, val]) => {
    const achievement = val.targetSales > 0 ? Number(((val.netSales / val.targetSales) * 100).toFixed(1)) : 0;
    const returnRate = val.netSales > 0 ? Number(((val.returnAmount / val.netSales) * 100).toFixed(2)) : 0;
    const discountRate = val.grossSales > 0 ? Number(((val.discountAmount / val.grossSales) * 100).toFixed(2)) : 0;

    return {
      region,
      netSales: val.netSales,
      targetSales: val.targetSales,
      achievement,
      returnRate,
      discountRate,
      storesCount: val.stores.size
    };
  }).sort((a, b) => b.netSales - a.netSales);
}

export function getCategorySummaries(data: MergedRetailRecord[]): CategorySummary[] {
  const map = new Map<string, {
    netSales: number;
    targetSales: number;
    unitsSold: number;
    returnAmount: number;
    stockoutCount: number;
  }>();

  data.forEach((row) => {
    const cat = row.category || 'General';
    const curr = map.get(cat) || {
      netSales: 0,
      targetSales: 0,
      unitsSold: 0,
      returnAmount: 0,
      stockoutCount: 0
    };
    curr.netSales += row.net_sales;
    curr.targetSales += row.target_sales;
    curr.unitsSold += row.units_sold;
    curr.returnAmount += row.return_amount;
    if (row.stockout_risk) curr.stockoutCount++;
    map.set(cat, curr);
  });

  return Array.from(map.entries()).map(([category, val]) => {
    const returnRate = val.netSales > 0 ? Number(((val.returnAmount / val.netSales) * 100).toFixed(2)) : 0;
    return {
      category,
      netSales: val.netSales,
      targetSales: val.targetSales,
      unitsSold: val.unitsSold,
      returnRate,
      stockoutCount: val.stockoutCount
    };
  }).sort((a, b) => b.netSales - a.netSales);
}

export function getStoreLeaderboard(data: MergedRetailRecord[]): StoreLeaderboardItem[] {
  const map = new Map<string, {
    store_id: string;
    store_name: string;
    region: string;
    city: string;
    store_format: string;
    netSales: number;
    targetSales: number;
    returnAmount: number;
  }>();

  data.forEach((row) => {
    const curr = map.get(row.store_id) || {
      store_id: row.store_id,
      store_name: row.store_name,
      region: row.region,
      city: row.city,
      store_format: row.store_format,
      netSales: 0,
      targetSales: 0,
      returnAmount: 0
    };
    curr.netSales += row.net_sales;
    curr.targetSales += row.target_sales;
    curr.returnAmount += row.return_amount;
    map.set(row.store_id, curr);
  });

  return Array.from(map.values()).map((s) => {
    const achievement = s.targetSales > 0 ? Number(((s.netSales / s.targetSales) * 100).toFixed(1)) : 0;
    const returnRate = s.netSales > 0 ? Number(((s.returnAmount / s.netSales) * 100).toFixed(2)) : 0;

    let status: 'Exceeding Target' | 'On Track' | 'At Risk' | 'Critical Failure' = 'On Track';
    if (achievement >= 105) status = 'Exceeding Target';
    else if (achievement >= 95) status = 'On Track';
    else if (achievement >= 85) status = 'At Risk';
    else status = 'Critical Failure';

    return {
      store_id: s.store_id,
      store_name: s.store_name,
      region: s.region,
      city: s.city,
      store_format: s.store_format,
      netSales: s.netSales,
      targetSales: s.targetSales,
      achievement,
      returnRate,
      status
    };
  }).sort((a, b) => b.achievement - a.achievement);
}

export function generateAutomatedInsights(
  data: MergedRetailRecord[],
  regions: RegionSummary[],
  categories: CategorySummary[],
  stores: StoreLeaderboardItem[]
): InsightSummary {
  const bestReg = regions[0] || { region: 'N/A', netSales: 0, achievement: 0 };
  const worstReg = regions[regions.length - 1] || { region: 'N/A', netSales: 0, achievement: 0 };

  const bestSt = stores[0] || { store_name: 'N/A', region: 'N/A', achievement: 0 };
  const worstSt = stores[stores.length - 1] || { store_name: 'N/A', region: 'N/A', achievement: 0 };

  const storesMissingTarget = stores.filter(s => s.achievement < 100);
  const highReturnCats = categories
    .filter(c => c.returnRate > 3.5)
    .map(c => ({ category: c.category, rate: c.returnRate }));

  const totalStockoutAlerts = data.filter(d => d.stockout_risk).length;

  const keyActions: string[] = [];

  if (bestReg.region !== 'N/A') {
    keyActions.push(`Capitalize on top performance in ${bestReg.region} region (${bestReg.achievement}% target achievement).`);
  }
  if (worstReg.region !== 'N/A' && worstReg.achievement < 100) {
    keyActions.push(`Initiate immediate commercial review for ${worstReg.region} region currently lagging at ${worstReg.achievement}% target achievement.`);
  }
  if (highReturnCats.length > 0) {
    keyActions.push(`Quality Control Warning: High return rates detected in ${highReturnCats.map(c => `${c.category} (${c.rate}%)`).join(', ')}. Examine vendor packaging & descriptions.`);
  }
  if (totalStockoutAlerts > 0) {
    keyActions.push(`Supply Chain Alert: ${totalStockoutAlerts} stockout instances detected across the selected filter scope. Expedite reorders for fast-moving SKUs.`);
  }
  if (storesMissingTarget.length > 0) {
    keyActions.push(`Performance Intervention: ${storesMissingTarget.length} out of ${stores.length} stores are currently below target revenue.`);
  }

  return {
    bestRegion: { name: bestReg.region, sales: bestReg.netSales, achievement: bestReg.achievement },
    worstRegion: { name: worstReg.region, sales: worstReg.netSales, achievement: worstReg.achievement },
    bestStore: { name: bestSt.store_name, region: bestSt.region, achievement: bestSt.achievement },
    worstStore: { name: worstSt.store_name, region: worstSt.region, achievement: worstSt.achievement },
    storesMissingTargetCount: storesMissingTarget.length,
    highReturnCategories: highReturnCats,
    stockoutAlertsCount: totalStockoutAlerts,
    keyActionItems: keyActions
  };
}

// Format numbers nicely ($1.24M, $142.50, 94.2%)
export function formatCurrency(amount: number): string {
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(2)}M`;
  }
  if (amount >= 1_000) {
    return `$${(amount / 1_000).toFixed(1)}K`;
  }
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatPercent(val: number): string {
  return `${val.toFixed(1)}%`;
}
