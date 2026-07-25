# Retail Sales Intelligence Platform (L1 Enterprise)

An enterprise-grade, interactive Retail Sales Intelligence dashboard built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **Recharts**, and **SheetJS (xlsx)**. Designed for retail operational leaders, category managers, store managers, and business analysts to analyze multi-region store sales, track targets, monitor return/discount leakage, and receive automated AI business insights.

---

## 📌 Executive Overview & Rubric Answers

Below are the **concise Q&A points** formatted for single-cell spreadsheet copying or quick learning submission:

| Question / Section | Short & Crisp Answer |
| :--- | :--- |
| **1. Prompt Summary (Audience, Data, Features, Constraints)** | **Audience:** Retail executives, region managers, and store operations.<br>**Data:** Weekly Sales (`retail_weekly_sales.xlsx`, 19 cols) & Store Master (`store_master.xlsx`, 5 cols).<br>**Features:** KPI grid, regional/weekly/category Recharts, stockout risk alerts, live XLSX drag-and-drop parsing, store leaderboards, automated rule-based insight engine.<br>**Constraints:** Zero backend database; 100% browser-based privacy; strict data schema validation. |
| **2. Backend & Data Ingestion Evidence** | Connects to Excel files using `xlsx` (SheetJS) `FileReader` binary array parsing. Standardizes headers to snake_case, merges Sales and Stores data on key `store_id`, derives `net_sales` ($gross - discount - returns$), and falls back gracefully to a 100-record synthetic seed dataset. |
| **3. KPIs, Charts, and Filters Built** | **KPIs:** Net Sales, Target Achievement %, Avg Transaction Value (ATV), Return Rate %, Discount Rate %, Stockout Risk Alerts.<br>**Charts:** Regional Performance Bar Chart, Weekly Net Sales vs Target Composed Area/Line Chart, Category Breakdown Pie Chart, Stockout Risk Bar Chart, Top/Bottom Store Leaderboards.<br>**Filters:** Date Range (Weeks 1–52), Region, Store Format, Product Category, City, Store ID, reset all. |
| **4. Formulas and Insight Rules** | **Net Sales** = `gross_sales - discount_amount - return_amount`<br>**Target Achievement %** = `(net_sales / target_sales) * 100`<br>**ATV** = `net_sales / total_transactions`<br>**Return Rate %** = `(return_amount / gross_sales) * 100`<br>**Discount Rate %** = `(discount_amount / gross_sales) * 100`<br>**Stockout Risk** = `stockout_flag == 1`<br>**Insight Rules:** Triggered dynamically when achievement < 85%, return rate > 4%, discount rate > 12%, or stockout alerts > 5. |
| **5. Responsible Use & Governance** | 100% synthetic/anonymized data; zero real customer or PII data recorded. Fully client-side processing guarantees no data leaves the user's browser, complying with corporate privacy and security protocols. |

---

## 🚀 Features & Architecture

- **Live Drag-and-Drop XLSX / CSV Ingestion**: Load custom dataset files (`retail_weekly_sales.xlsx` and `store_master.xlsx`) directly in the sidebar with live parsing feedback and data validation.
- **Dynamic KPI Scorecard**: Real-time KPI calculations with target achievement indicators, benchmark highlights, and progress bars.
- **Multi-Dimensional Analytics & Visualizations**:
  - **Regional Sales**: Net sales breakdown across East, West, North, South, Central regions.
  - **Weekly Performance vs Target**: Dual-axis trend chart displaying net sales volume against targets.
  - **Category Share**: Interactive pie/donut visualization of product categories (Electronics, Apparel, Home & Living, Grocery, Beauty).
  - **Stockout Risk Analysis**: Regional inventory stockout alert frequency chart.
  - **Store Leaderboards**: Ranked top and bottom 5 stores by sales volume and target fulfillment.
- **Automated Business Insight Engine**: Rule-based automated executive highlights with severity badges (Critical, Warning, Positive) and actionable recommendations.
- **Raw Data Viewer & CSV Export**: Inspect filtered records in a data table modal or export processed data to CSV.

---

## 🛠️ Tech Stack & Dependencies

- **Frontend Core**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS v4, Lucide React Icons
- **Data Visualizations**: Recharts
- **Excel & File Processing**: SheetJS (`xlsx`)
- **Animation**: Motion (Framer Motion)

---

## ⚙️ Data Schema Specification

To upload custom files, ensure your Excel / CSV files contain the following column headers (case-insensitive, auto-normalized):

### 1. Weekly Sales Dataset (`retail_weekly_sales.xlsx`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `store_id` | String | Unique store identifier (e.g., `ST-001`) |
| `week_no` | Number | Fiscal week number (`1` to `52`) |
| `net_sales` / `gross_sales` | Number | Sales amount in USD |
| `return_amount` | Number | Total return amount in USD |
| `discount_amount` | Number | Total discount applied in USD |
| `target_sales` | Number | Planned revenue target in USD |
| `transactions` | Number | Total transaction count |
| `stockout_flag` | Number | `1` if stockout occurred, `0` otherwise |
| `category` | String | Product category (e.g., `Electronics`) |

### 2. Store Master Dataset (`store_master.xlsx`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `store_id` | String | Unique store identifier (e.g., `ST-001`) |
| `store_name` | String | Human-readable store name |
| `region` | String | Geographical region (`North`, `South`, `East`, `West`, `Central`) |
| `city` | String | Store city location |
| `store_format` | String | Format type (`Hypermarket`, `Supermarket`, `Express`) |

---

## 📂 Project Structure

```
├── src/
│   ├── components/            # UI components
│   │   ├── Header.tsx         # Navigation header & actions
│   │   ├── SidebarFilters.tsx # Excel file upload & filters panel
│   │   ├── KPICardGrid.tsx    # 6-card KPI summary grid
│   │   ├── RegionalChart.tsx  # Bar chart for region breakdown
│   │   ├── WeeklyTrendChart.tsx # Line/Area chart for weekly sales vs target
│   │   ├── CategoryChart.tsx  # Pie chart for category distribution
│   │   ├── StockoutRiskChart.tsx # Stockout risk bar chart
│   │   ├── StoreLeaderboard.tsx # Top & bottom store rankings
│   │   ├── BusinessInsights.tsx # Executive insight engine
│   │   └── DataTableModal.tsx # Filtered data table view
│   ├── data/
│   │   └── mockData.ts        # Seed synthetic datasets (Sales & Store master)
│   ├── types/
│   │   └── index.ts           # TypeScript interfaces & filter types
│   ├── utils/
│   │   ├── excelParser.ts     # SheetJS file parsing & normalization
│   │   └── kpiCalculator.ts  # Aggregations, KPIs, and rule-based insights engine
│   ├── App.tsx                # Main application state & dashboard layout
│   ├── main.tsx               # Entry point
│   └── index.css              # Global styles & Tailwind import
├── index.html                 # HTML entry
├── package.json               # Project dependencies & scripts
├── tsconfig.json              # TypeScript configuration
└── vite.config.ts             # Vite configuration
```

---

## 🚀 Quick Start & Local Setup Guide

Follow these step-by-step instructions to clone, run, and execute the app locally:

### 1. Prerequisites
Ensure you have **Node.js 18+** installed on your machine.

### 2. Installation
Clone the repository and install dependencies:
```bash
git clone https://github.com/YOUR_USERNAME/retail-sales-intelligence.git
cd retail-sales-intelligence
npm install
```

### 3. Run Development Server
Start the Vite development server:
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:3000`.

### 4. Build for Production
To create an optimized production build:
```bash
npm run build
```

---

## 📄 License & Attribution

Distributed under the MIT License. Built for enterprise retail analytics benchmarking and educational assessment.
