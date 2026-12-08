# FinTrack

FinTrack is a frontend-only personal finance and monthly budgeting web application built with React, Vite, Tailwind CSS v4, Recharts, and browser `localStorage`. It lets you track income and expenses, organize custom categories, plan monthly category budgets, inspect multi-period analytics, and export/import complete JSON backups directly in your browser.

---

## Overview

FinTrack is designed as a single-user, client-side financial workspace with zero backend dependencies. All transactions, categories, monthly budgets, preferences, and profile details are managed via React Context providers and persisted locally in your browser's `localStorage`.

---

## Screenshots

> Project screenshots have not been added to the repository yet. Once captured from a running build (`npm run dev` or `npm run preview`), add them here (for example under `docs/screenshots/`) covering:
> - **Dashboard** (light and dark themes)
> - **Transactions** (search, filters, and transaction modal)
> - **Budgets** (monthly limits and status indicators)
> - **Categories** (active and archived management)
> - **Analytics** (trends, category pie distribution, and budget vs. actual table)
> - **Settings** (appearance theme cards and backup management)

---

## Key Features

- **Dashboard & Monthly Financial Overview (`/`)**
  - Month selector defaulting to the current local month (`YYYY-MM`) with previous/next month navigation and a quick `Current Month` reset.
  - Four monthly summary cards: **Total Income**, **Total Expenses**, **Available Balance** (income minus all actual expenses), and **Budget Remaining** (planned budgets minus budgeted spending), with previous-month percentage comparisons.
  - Budget Allocation vs. Monthly Income indicator (warning when planned budgets exceed income).
  - **Budget Progress** highlighting up to the top 5 priority categories (over-budget categories first, followed by categories closest to their limit) with a link to `/budgets`, plus separately tracked **Unbudgeted Expenses**.
  - **Six-Month Financial Trend** bar chart ending on the selected month and **Recent Transactions** (latest 5 entries in the selected month).
- **Income & Expense Management (`/transactions`)**
  - Create, edit, and delete income and expense transactions with field validation and optional descriptions.
  - Preserves historical category associations using stable category IDs (`categoryId`), including transactions linked to archived categories.
- **Category Management (`/categories`)**
  - Separate **Expense** and **Income** tabs with **Active** and **Archived** views.
  - Create custom categories with color swatches, rename/recolor existing categories, archive active categories, restore archived categories (with optional remembered budget restoration for expense categories), and permanently delete categories that have no transaction or budget history.
  - Prevents duplicate category names within the same transaction type across both active and archived categories.
- **Monthly Category Budgets (`/budgets`)**
  - Set, edit, and confirm-remove (`RemoveBudgetDialog`) monthly expense category limits independently per month.
  - Carries forward active budgets when initializing future months without overwriting historical months.
  - Separates budgeted spending from unbudgeted spending and highlights **Over-Budget** and **Near-Limit** categories.
- **Financial Analytics & Charts (`/analysis`, with `/analytics` redirecting to `/analysis`)**
  - Period selector supporting **Last 3 months**, **Last 6 months** (default), **Last 12 months**, **This year**, **All time**, and validated **Custom date range**.
  - Overview cards, previous-period comparison cards, multi-series **Financial Trends** line chart (Income, Expense, Net Cash Flow), **Expense Distribution** pie chart, cash-flow highlights, category breakdowns, and a **Budget vs. Actual Spending** summary table.
  - Averages divide across all calendar months in the selected range, including zero-transaction months.
- **Search, Filtering & Sorting**
  - Case-insensitive transaction search matching title, description, or resolved category name.
  - Filter by category (including archived categories), filter by type (`Income` / `Expense`), sort by newest, oldest, highest, or lowest amount, and clear active controls with `Reset Filters`.
- **Light & Dark Themes (`/settings`)**
  - Interactive **Light** (Soft Mint / White / Deep Teal) and **Dark** (Deep Forest / Teal / Emerald) theme selection cards with instant switching and persistent preference storage.
- **Currency & Date Preferences (`/settings`)**
  - Configurable display currency (`ETB`, `USD`, `EUR`, `GBP`, `CAD`, `AUD`, `JPY`, `CNY`, `INR`, `KES`) and date format (`DD/MM/YYYY`, `MM/DD/YYYY`, `YYYY-MM-DD`, `DD MMM YYYY`, `MMM DD, YYYY`).
- **JSON Backup Export & Import (`/settings`)**
  - Export all five data sections (`transactions`, `categories`, `budgets`, `preferences`, `profile`) into a versioned JSON file (`app: "FinTrack"`, `backupVersion: 1`).
  - Strictly validates backup structure, category links, budgets, preferences, and profile data before applying updates atomically; invalid files are rejected without modifying existing data.
  - Includes a confirmation-protected **Clear All Data** action (`ClearAllDialog`) to reset the workspace.

---

## Technology Stack

- **UI Framework:** React 19 (`react`, `react-dom`)
- **Build Tool:** Vite 8 (`vite`, `@vitejs/plugin-react`)
- **Routing:** React Router 7 (`react-router-dom`)
- **Styling:** Tailwind CSS v4 (`tailwindcss`, `@tailwindcss/vite`)
- **Charts:** Recharts 3 (`recharts`)
- **Icons:** Lucide React (`lucide-react`), React Icons (`react-icons`)
- **Linting:** ESLint 10 (`eslint`, `@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`)

---

## Application Architecture

FinTrack uses a layered React Context + utility-module architecture:

1. **Provider Hierarchy (`src/main.jsx`)**
   ```text
   BrowserRouter
    └── CategoryProvider      (categories state + localStorage sync)
         └── DataProvider     (transactions state + category reference sync)
              └── BudgetProvider      (monthly budgets + carry-forward initialization)
                   └── ProfileProvider    (display name, avatar color, initials)
                        └── PreferencesProvider (currency, dateFormat, theme class)
                             └── App      (MainLayout + routes)
   ```
2. **Routing (`src/App.jsx`)**
   - Uses `BrowserRouter` with `MainLayout` wrapping `/`, `/transactions`, `/categories`, `/budgets`, `/analysis` (plus `<Navigate to="/analysis" replace />` for `/analytics`), `/settings`, and a `*` wildcard route rendering `NotFound`.
3. **Pure Calculation & Validation Utilities (`src/utils/`)**
   - Financial aggregations, dashboard summaries, analytics period reports, monthly budget carry-forward, transaction filtering, form validation, safe JSON storage (`storage.js`), and versioned backup validation (`backup.js`) live in dedicated JS utility modules independent of UI components.

---

## Project Folder Structure

```text
FinTrack/
├── index.html
├── package.json
├── vite.config.js
├── eslint.config.js
├── vercel.json
├── public/
│   └── favicon.svg
├── src/
│   ├── App.jsx
│   ├── index.css
│   ├── main.jsx
│   ├── components/
│   │   ├── analytics/
│   │   │   ├── AnalyticsCard.jsx
│   │   │   ├── categoryColors.js
│   │   │   ├── ExpenseCategoryItem.jsx
│   │   │   ├── ExpenseCategoryList.jsx
│   │   │   └── InsightCard.jsx
│   │   ├── budgets/
│   │   │   ├── BudgetFormModal.jsx
│   │   │   ├── CategoryBudgetRow.jsx
│   │   │   ├── RemoveBudgetDialog.jsx
│   │   │   └── RestoreCategoryDialog.jsx
│   │   ├── categories/
│   │   │   └── CategoryFormModal.jsx
│   │   ├── charts/
│   │   │   ├── ChartEmptyState.jsx
│   │   │   ├── CustomTooltip.jsx
│   │   │   ├── ExpenseByCategoryChart.jsx
│   │   │   ├── IncomeExpenseBarChart.jsx
│   │   │   └── IncomeExpenseLineChart.jsx
│   │   ├── common/
│   │   │   └── Modal.jsx
│   │   ├── dashboard/
│   │   │   └── DashboardStatCard.jsx
│   │   ├── layout/
│   │   │   ├── MainLayout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── settings/
│   │   │   ├── Avatar.jsx
│   │   │   ├── avatarColors.js
│   │   │   ├── ClearAllDialog.jsx
│   │   │   └── formats.js
│   │   └── transactions/
│   │       ├── DeleteDialog.jsx
│   │       ├── EmptyState.jsx
│   │       ├── RecentTransactionsRow.jsx
│   │       ├── TransactionForm.jsx
│   │       └── TransactionRow.jsx
│   ├── constants/
│   │   ├── defaultCategories.js
│   │   └── navigation.js
│   ├── context/
│   │   ├── BudgetContext.jsx
│   │   ├── BudgetProvider.jsx
│   │   ├── CategoryContext.jsx
│   │   ├── CategoryProvider.jsx
│   │   ├── DataContext.jsx
│   │   ├── DataProvider.jsx
│   │   ├── PreferencesContext.jsx
│   │   ├── PreferencesProvider.jsx
│   │   ├── ProfileContext.jsx
│   │   └── ProfileProvider.jsx
│   ├── hooks/
│   │   ├── useBudgets.jsx
│   │   ├── useCategories.jsx
│   │   ├── useFormatters.jsx
│   │   └── usePreferences.jsx
│   ├── pages/
│   │   ├── Analytics.jsx
│   │   ├── Budgets.jsx
│   │   ├── Categories.jsx
│   │   ├── Dashboard.jsx
│   │   ├── NotFound.jsx
│   │   ├── Settings.jsx
│   │   └── Transactions.jsx
│   └── utils/
│       ├── analyticsCalculations.js
│       ├── backup.js
│       ├── budgetCalculations.js
│       ├── calculations.js
│       ├── categoryHelpers.js
│       ├── currency.js
│       ├── dashboardCalculations.js
│       ├── dataTransformations.js
│       ├── date.js
│       ├── storage.js
│       ├── transactionFilters.js
│       └── transactionFormValidation.js
└── tests/
    ├── analytics.test.mjs
    ├── backupAndAnalytics.test.mjs
    ├── dashboard.test.mjs
    ├── pair2.test.mjs
    ├── productionAudit.test.mjs
    └── uiux.test.mjs
```

---

## Installation

### Prerequisites

- **Node.js** (v18+ or v20+ recommended for Vite 8 and `node` ESM test scripts)
- **npm**

### Steps

```bash
git clone https://github.com/zerfe-123-abc/fintrack.git
cd fintrack
npm install
```

---

## Development

Start the local Vite development server with hot module replacement:

```bash
npm run dev
```

Run ESLint across the project:

```bash
npm run lint
```

---

## Production Build

Create an optimized production bundle in `dist/`:

```bash
npm run build
```

Preview the production bundle locally:

```bash
npm run preview
```

---

## Testing

FinTrack includes Node-based automated unit and Vite SSR test suites under `tests/`:

- **Backup validation & monthly averages:**
  ```bash
  node tests/backupAndAnalytics.test.mjs
  ```
- **Dashboard calculations & monthly comparisons:**
  ```bash
  node tests/dashboard.test.mjs
  ```
- **Analytics periods, breakdowns, and comparisons:**
  ```bash
  node tests/analytics.test.mjs
  ```
- **Transaction description search & budget removal isolation:**
  ```bash
  node tests/pair2.test.mjs
  ```
- **UI/UX accessibility, layout, and component SSR checks:**
  ```bash
  node tests/uiux.test.mjs
  ```
- **Cross-feature category/budget rules & full route SSR smoke tests:**
  ```bash
  node tests/productionAudit.test.mjs
  ```

---

## Data Storage & Privacy

- **Frontend-only architecture:** FinTrack runs entirely in your browser with no backend server, authentication service, or external database.
- **State & persistence:** Runtime state is managed through React Context API (`DataProvider`, `CategoryProvider`, `BudgetProvider`, `ProfileProvider`, `PreferencesProvider`) and persisted to browser `localStorage` under these keys:
  - `transaction`
  - `categories`
  - `budgets`
  - `preferenceData`
  - `profileData`
- **Corruption protection:** `src/utils/storage.js` preserves malformed stored JSON under `<key>_corrupt_backup` before falling back to safe defaults.
- **Device/browser isolation:** There is no automatic cloud synchronization. Clearing browser site data removes local state unless you first export a JSON backup from **Settings → Data Management**.

---

## Deployment on Vercel

FinTrack includes [vercel.json](vercel.json) with SPA fallback rewrites so direct refreshes and deep links (such as `/transactions`, `/budgets`, `/analysis`, or `/settings`) serve `index.html`:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### Deploy via Vercel Dashboard (GitHub Integration)

1. Push your repository to GitHub (`main` branch).
2. Import the repository in the Vercel dashboard.
3. Verify the build settings:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Deploy and verify direct route loading (`/`, `/transactions`, `/budgets`, `/categories`, `/analysis`, `/settings`, and a 404 path).

### Deploy via Vercel CLI

```bash
npm install -g vercel
vercel login
vercel --prod
```

---

## Future Improvements

The following enhancements are not currently implemented and are potential future work:

- **End-to-end browser test suite** (e.g., Playwright or Cypress) to automate full DOM, chart interaction, and responsive viewport testing.
- **CSV / Excel import & export** alongside the existing full JSON backup format.
- **Recurring transactions** for automated scheduled income and bills.
- **Code splitting** via route-level `React.lazy` imports to reduce the main bundle chunk size.
- **Optional encrypted export or cloud sync** if multi-device synchronization is desired later.
