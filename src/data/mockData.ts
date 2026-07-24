import { StoreMasterRecord, MergedRetailRecord } from '../types/retail';

export const DEFAULT_STORE_MASTER: StoreMasterRecord[] = [
  { store_id: 'STORE_01', store_name: 'Metro Central', region: 'North', city: 'New York', store_format: 'Hypermarket' },
  { store_id: 'STORE_02', store_name: 'Boutique West', region: 'West', city: 'Los Angeles', store_format: 'Boutique' },
  { store_id: 'STORE_03', store_name: 'Outlet South', region: 'South', city: 'Houston', store_format: 'Supermarket' },
  { store_id: 'STORE_04', store_name: 'Plaza East', region: 'East', city: 'Philadelphia', store_format: 'Express' },
  { store_id: 'STORE_05', store_name: 'Heartland Hub', region: 'Central', city: 'Chicago', store_format: 'Hypermarket' },
  { store_id: 'STORE_06', store_name: 'Valley Center', region: 'West', city: 'Phoenix', store_format: 'Supermarket' },
  { store_id: 'STORE_07', store_name: 'Bay Galleria', region: 'West', city: 'San Jose', store_format: 'Department Store' },
  { store_id: 'STORE_08', store_name: 'Lone Star Super', region: 'South', city: 'Dallas', store_format: 'Hypermarket' },
  { store_id: 'STORE_09', store_name: 'Capital Express', region: 'East', city: 'Washington DC', store_format: 'Express' },
  { store_id: 'STORE_10', store_name: 'Lakeside Mall', region: 'Central', city: 'Minneapolis', store_format: 'Department Store' },
  { store_id: 'STORE_11', store_name: 'Sunshine Plaza', region: 'South', city: 'Miami', store_format: 'Supermarket' },
  { store_id: 'STORE_12', store_name: 'Emerald City', region: 'West', city: 'Seattle', store_format: 'Boutique' },
  { store_id: 'STORE_13', store_name: 'Rocky Mountain', region: 'Central', city: 'Denver', store_format: 'Hypermarket' },
  { store_id: 'STORE_14', store_name: 'Peachtree Mart', region: 'South', city: 'Atlanta', store_format: 'Express' },
  { store_id: 'STORE_15', store_name: 'Beacon Hill', region: 'North', city: 'Boston', store_format: 'Boutique' },
  { store_id: 'STORE_16', store_name: 'Motor City Outlet', region: 'Central', city: 'Detroit', store_format: 'Supermarket' },
  { store_id: 'STORE_17', store_name: 'Pacific Crest', region: 'West', city: 'Portland', store_format: 'Supermarket' },
  { store_id: 'STORE_18', store_name: 'Queen City Mall', region: 'East', city: 'Charlotte', store_format: 'Department Store' },
  { store_id: 'STORE_19', store_name: 'Liberty Avenue', region: 'North', city: 'Pittsburgh', store_format: 'Express' },
  { store_id: 'STORE_20', store_name: 'Gamble Square', region: 'Central', city: 'Indianapolis', store_format: 'Supermarket' },
];

export const CATEGORIES = [
  'Electronics',
  'Apparel & Fashion',
  'Grocery & Gourmet',
  'Home & Living',
  'Beauty & Health'
];

export function generateSyntheticSalesData(): MergedRetailRecord[] {
  const records: MergedRetailRecord[] = [];
  let recordId = 1;

  // Generate 52 weeks for 20 stores across 2-3 categories per store/week to total ~1,920 rows
  const startDate = new Date(2025, 0, 5); // Week 1

  DEFAULT_STORE_MASTER.forEach((store) => {
    // Base volume factors by region and store format
    const formatMultiplier = 
      store.store_format === 'Hypermarket' ? 1.6 :
      store.store_format === 'Department Store' ? 1.3 :
      store.store_format === 'Supermarket' ? 1.1 :
      store.store_format === 'Boutique' ? 0.8 : 0.6;

    const regionPerformanceMultiplier = 
      store.region === 'North' ? 1.12 :
      store.region === 'West' ? 1.05 :
      store.region === 'Central' ? 0.98 :
      store.region === 'South' ? 0.94 : 0.88; // East is struggling slightly for insights!

    for (let week = 1; week <= 52; week++) {
      const weekDate = new Date(startDate.getTime() + (week - 1) * 7 * 86400000);
      const dateStr = weekDate.toISOString().split('T')[0];

      // Seasonal wave (Q4 boost)
      const seasonality = 1 + Math.sin((week / 52) * Math.PI * 2 - Math.PI / 2) * 0.2 + (week > 44 ? 0.35 : 0);

      CATEGORIES.forEach((category) => {
        // Pseudo random deterministic seed for reproducible high quality synthetic data
        const seed = (parseInt(store.store_id.replace('STORE_', ''), 10) * 100 + week * 10 + CATEGORIES.indexOf(category)) % 100;
        
        // Base gross sales ($10k - $45k per record)
        const baseSales = (12000 + (seed % 25) * 800) * formatMultiplier * regionPerformanceMultiplier * seasonality;
        const targetSales = Math.round(baseSales * (0.9 + ((seed % 15) / 50)));

        // Category adjustments: High return in Apparel & Electronics
        let returnRatePct = (seed % 5) + 1.2;
        if (category === 'Apparel & Fashion') returnRatePct += 3.8; // ~5-8% return rate
        if (category === 'Electronics') returnRatePct += 2.1;
        if (store.region === 'East') returnRatePct += 1.5; // High return region for insight pattern

        let discountRatePct = (seed % 8) + 2.0;
        if (category === 'Beauty & Health') discountRatePct += 4.5; // Heavy promo category

        const grossSales = Math.round(baseSales);
        const discountAmount = Math.round(grossSales * (discountRatePct / 100));
        const netSales = Math.max(1000, grossSales - discountAmount);
        const returnAmount = Math.round(netSales * (returnRatePct / 100));

        const avgPricePerUnit = 
          category === 'Electronics' ? 180 :
          category === 'Home & Living' ? 75 :
          category === 'Apparel & Fashion' ? 45 :
          category === 'Beauty & Health' ? 28 : 12;

        const unitsSold = Math.max(10, Math.round(netSales / avgPricePerUnit));
        const itemsPerTx = category === 'Grocery & Gourmet' ? 6 : category === 'Beauty & Health' ? 3 : 1.8;
        const transactionsCount = Math.max(5, Math.round(unitsSold / itemsPerTx));

        // Stockout flag (12% of records face stockout risk)
        const stockoutRisk = (seed % 9 === 0) || (category === 'Electronics' && week % 6 === 0);
        const stockoutDays = stockoutRisk ? (seed % 4) + 1 : 0;

        const returnRate = Number(((returnAmount / netSales) * 100).toFixed(2));
        const discountRate = Number(((discountAmount / grossSales) * 100).toFixed(2));
        const targetAchievement = Number(((netSales / targetSales) * 100).toFixed(2));
        const avgTransactionValue = Number((netSales / transactionsCount).toFixed(2));

        records.push({
          id: `REC_${recordId++}`,
          store_id: store.store_id,
          store_name: store.store_name,
          week_no: week,
          date: dateStr,
          region: store.region,
          city: store.city,
          store_format: store.store_format,
          category: category,
          gross_sales: grossSales,
          net_sales: netSales,
          target_sales: targetSales,
          units_sold: unitsSold,
          transactions_count: transactionsCount,
          return_amount: returnAmount,
          discount_amount: discountAmount,
          discount_rate: discountRate,
          return_rate: returnRate,
          target_achievement: targetAchievement,
          avg_transaction_value: avgTransactionValue,
          stockout_risk: stockoutRisk,
          stockout_days: stockoutDays,
        });
      });
    }
  });

  return records;
}
