import * as XLSX from 'xlsx';
import { RawSalesRecord, StoreMasterRecord, MergedRetailRecord } from '../types/retail';
import { DEFAULT_STORE_MASTER } from '../data/mockData';

export interface ParseResult<T> {
  data: T[];
  headers: string[];
  totalRows: number;
  errors: string[];
  filename: string;
}

// Helper to normalize column names for robust file uploads
function normalizeKey(key: string): string {
  return key.toString().toLowerCase().trim().replace(/[^a-z0-0_]/g, '_').replace(/_+/g, '_');
}

export function parseExcelOrCsv<T>(
  file: File,
  type: 'sales' | 'stores'
): Promise<ParseResult<T>> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const buffer = e.target?.result;
        if (!buffer) {
          throw new Error('File reading failed: buffer is empty');
        }

        const workbook = XLSX.read(buffer, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        const rawJson = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: '' });

        if (!rawJson || rawJson.length === 0) {
          return resolve({
            data: [],
            headers: [],
            totalRows: 0,
            errors: ['The uploaded file contains no data rows.'],
            filename: file.name
          });
        }

        const rawHeaders = Object.keys(rawJson[0]);
        const errors: string[] = [];

        if (type === 'sales') {
          const parsedSales = rawJson.map((row) => {
            const normalizedRow: Record<string, any> = {};
            Object.keys(row).forEach((key) => {
              normalizedRow[normalizeKey(key)] = row[key];
            });

            const store_id = String(
              normalizedRow.store_id || normalizedRow.storeid || normalizedRow.store || 'STORE_01'
            ).trim();

            const week_no = Number(
              normalizedRow.week_no || normalizedRow.weekno || normalizedRow.week || 1
            ) || 1;

            const gross_sales = Number(
              normalizedRow.gross_sales || normalizedRow.gross_revenue || normalizedRow.gross || 0
            );

            const net_sales = Number(
              normalizedRow.net_sales || normalizedRow.net_revenue || normalizedRow.sales || gross_sales || 0
            );

            const target_sales = Number(
              normalizedRow.target_sales || normalizedRow.target || normalizedRow.sales_target || net_sales || 1000
            );

            const units_sold = Number(
              normalizedRow.units_sold || normalizedRow.units || normalizedRow.quantity || 1
            );

            const transactions_count = Number(
              normalizedRow.transactions_count || normalizedRow.transactions || normalizedRow.orders || Math.max(1, Math.round(units_sold / 2))
            );

            const return_amount = Number(
              normalizedRow.return_amount || normalizedRow.return_amt || normalizedRow.returns || 0
            );

            const discount_amount = Number(
              normalizedRow.discount_amount || normalizedRow.discount_amt || normalizedRow.discounts || 0
            );

            const category = String(
              normalizedRow.category || normalizedRow.category_name || normalizedRow.product_category || 'General'
            ).trim();

            const stockout_val = normalizedRow.stockout_flag ?? normalizedRow.stock_status ?? normalizedRow.stockout ?? false;
            const stockout_flag = String(stockout_val).toLowerCase().includes('risk') || String(stockout_val) === '1' || stockout_val === true;

            const stockout_days = Number(normalizedRow.stockout_days || (stockout_flag ? 3 : 0));

            return {
              store_id,
              week_no,
              date: String(normalizedRow.date || `2025-W${week_no}`),
              region: String(normalizedRow.region || normalizedRow.region_id || ''),
              city: String(normalizedRow.city || ''),
              category,
              gross_sales,
              net_sales,
              target_sales,
              units_sold,
              transactions_count,
              return_amount,
              discount_amount,
              stockout_flag,
              stockout_days
            } as RawSalesRecord;
          });

          resolve({
            data: parsedSales as unknown as T[],
            headers: rawHeaders,
            totalRows: parsedSales.length,
            errors,
            filename: file.name
          });
        } else {
          // store master parsing
          const parsedStores = rawJson.map((row) => {
            const normalizedRow: Record<string, any> = {};
            Object.keys(row).forEach((key) => {
              normalizedRow[normalizeKey(key)] = row[key];
            });

            return {
              store_id: String(normalizedRow.store_id || normalizedRow.storeid || normalizedRow.id || '').trim(),
              store_name: String(normalizedRow.store_name || normalizedRow.name || normalizedRow.store || '').trim(),
              region: String(normalizedRow.region || normalizedRow.region_name || 'North').trim(),
              city: String(normalizedRow.city || 'Metro City').trim(),
              store_format: String(normalizedRow.store_format || normalizedRow.format || 'Supermarket').trim()
            } as StoreMasterRecord;
          }).filter(s => s.store_id.length > 0);

          resolve({
            data: parsedStores as unknown as T[],
            headers: rawHeaders,
            totalRows: parsedStores.length,
            errors,
            filename: file.name
          });
        }
      } catch (err: any) {
        reject(err?.message || 'Error processing Excel/CSV file.');
      }
    };

    reader.onerror = () => reject('Failed to read input file.');
    reader.readAsBinaryString(file);
  });
}

export function combineSalesAndStoreMaster(
  salesRecords: RawSalesRecord[],
  storeMaster: StoreMasterRecord[] = DEFAULT_STORE_MASTER
): MergedRetailRecord[] {
  const storeMap = new Map<string, StoreMasterRecord>();
  storeMaster.forEach((s) => storeMap.set(s.store_id, s));

  return salesRecords.map((sale, idx) => {
    const storeInfo = storeMap.get(sale.store_id) || {
      store_id: sale.store_id,
      store_name: `Store ${sale.store_id}`,
      region: sale.region || 'North',
      city: sale.city || 'Unknown City',
      store_format: 'Supermarket'
    };

    const grossSales = Math.max(0, sale.gross_sales || sale.net_sales || 0);
    const netSales = Math.max(0, sale.net_sales || grossSales);
    const targetSales = Math.max(1, sale.target_sales || netSales);
    const unitsSold = Math.max(1, sale.units_sold || 1);
    const txCount = Math.max(1, sale.transactions_count || 1);
    const returnAmt = Math.max(0, sale.return_amount || 0);
    const discountAmt = Math.max(0, sale.discount_amount || 0);

    const discountRate = grossSales > 0 ? Number(((discountAmt / grossSales) * 100).toFixed(2)) : 0;
    const returnRate = netSales > 0 ? Number(((returnAmt / netSales) * 100).toFixed(2)) : 0;
    const targetAchievement = Number(((netSales / targetSales) * 100).toFixed(2));
    const avgTransactionValue = Number((netSales / txCount).toFixed(2));
    const isStockout = Boolean(sale.stockout_flag);

    return {
      id: `REC_${idx + 1}`,
      store_id: sale.store_id,
      store_name: storeInfo.store_name,
      week_no: sale.week_no || 1,
      date: sale.date || `Week ${sale.week_no || 1}`,
      region: storeInfo.region,
      city: storeInfo.city,
      store_format: storeInfo.store_format,
      category: sale.category || sale.category_id || 'General',
      gross_sales: grossSales,
      net_sales: netSales,
      target_sales: targetSales,
      units_sold: unitsSold,
      transactions_count: txCount,
      return_amount: returnAmt,
      discount_amount: discountAmt,
      discount_rate: discountRate,
      return_rate: returnRate,
      target_achievement: targetAchievement,
      avg_transaction_value: avgTransactionValue,
      stockout_risk: isStockout,
      stockout_days: sale.stockout_days || (isStockout ? 2 : 0)
    };
  });
}

// Download CSV helper
export function exportToCsv(filename: string, rows: Record<string, any>[]) {
  if (!rows || !rows.length) return;
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const csvContent = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
