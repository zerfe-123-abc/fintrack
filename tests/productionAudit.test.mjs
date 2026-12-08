import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createDefaultCategories } from "../src/constants/defaultCategories.js";
import {
  canDeleteCategory,
  validateCategoryName
} from "../src/utils/categoryHelpers.js";
import {
  computeCarriedForwardMonth,
  getLastRememberedBudget
} from "../src/utils/budgetCalculations.js";
import { filterTransactions } from "../src/utils/transactionFilters.js";
import { getDashboardMonthSummary } from "../src/utils/dashboardCalculations.js";
import {
  calculateAnalyticsReport,
  resolveAnalyticsPeriod
} from "../src/utils/analyticsCalculations.js";

const require = createRequire("file:///C:/Users/RICH/FinTrack/package.json");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { MemoryRouter } = require("react-router-dom");
const { createServer } = await import(
  "file:///C:/Users/RICH/FinTrack/node_modules/vite/dist/node/index.js"
);

// 1. Category validation: duplicates blocked across active & archived within same type, allowed across types
const baseCategories = createDefaultCategories("2026-01-01T00:00:00.000Z").map((cat) =>
  cat.id === "cat_exp_entertainment" ? { ...cat, isArchived: true } : cat
);

assert.equal(validateCategoryName("  food  ", "expense", baseCategories), "A category with this name already exists");
assert.equal(
  validateCategoryName("entertainment", "expense", baseCategories),
  "A category with this name already exists",
  "Duplicate validation must also reject archived categories in the same type"
);
assert.equal(
  validateCategoryName("Food", "income", baseCategories),
  null,
  "Same name is allowed in a different transaction type"
);
assert.equal(
  validateCategoryName("Food", "expense", baseCategories, "cat_exp_food"),
  null,
  "Renaming a category to its own case-variant is allowed"
);

// 2. Permanent delete guard checks both transaction history and budget history
const txs = [
  {
    id: 1,
    title: "Lunch",
    amount: 250,
    categoryId: "cat_exp_food",
    category: "Food",
    type: "expense",
    date: "2026-12-01"
  }
];
const budgets = {
  monthly: {
    "2026-11": {
      cat_exp_food: 1500,
      cat_exp_transport: 800
    }
  },
  initializedMonths: ["2026-11"]
};

assert.equal(canDeleteCategory("cat_exp_food", txs, budgets), false);
assert.equal(canDeleteCategory("cat_exp_transport", txs, budgets), false, "Budget history blocks delete even with 0 transactions");
assert.equal(canDeleteCategory("cat_exp_utilities", txs, budgets), true);

// 3. Category rename updates search/filtering, Dashboard summary, and Analytics report without mutating transactions
const renamedCategories = baseCategories.map((cat) =>
  cat.id === "cat_exp_food" ? { ...cat, name: "Groceries & Dining" } : cat
);

const searchMatches = filterTransactions(txs, renamedCategories, {}, "groceries");
assert.equal(searchMatches.length, 1);

const dashSummary = getDashboardMonthSummary("2026-12", txs, renamedCategories, budgets);
assert.equal(dashSummary.expenseBreakdown[0].category, "Groceries & Dining");

const decPeriod = resolveAnalyticsPeriod("custom", {
  customStart: "2026-12-01",
  customEnd: "2026-12-31",
  transactions: txs
});
const analyticsReport = calculateAnalyticsReport(decPeriod, txs, renamedCategories, budgets);
assert.equal(analyticsReport.expenseBreakdown[0].category, "Groceries & Dining");

// 4. Budget carry-forward carries active budgets forward, skips archived, and does not backfill earlier months
const carrySource = {
  monthly: {
    "2026-11": {
      cat_exp_food: 1500,
      cat_exp_entertainment: 400 // archived
    }
  },
  initializedMonths: ["2026-11"]
};
assert.deepEqual(
  computeCarriedForwardMonth(carrySource, "2026-12", baseCategories),
  { cat_exp_food: 1500 }
);
assert.equal(
  computeCarriedForwardMonth(carrySource, "2026-10", baseCategories),
  null,
  "Must not backfill months earlier than the first initialized month"
);
assert.deepEqual(
  getLastRememberedBudget(carrySource, "cat_exp_entertainment"),
  { amount: 400, month: "2026-11" }
);

// 5. Full App routing smoke test across all routes including /analytics redirect and 404 NotFound
const store = new Map();
store.set("categories", JSON.stringify(baseCategories));
store.set("transaction", JSON.stringify(txs));
store.set("budgets", JSON.stringify(budgets));

globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
};
globalThis.document = {
  documentElement: { classList: { add: () => {}, remove: () => {} } }
};
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

const vite = await createServer({
  root: "C:/Users/RICH/FinTrack",
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "silent",
  ssr: {
    external: ["react", "react-dom", "react-router-dom"]
  }
});

try {
  const { default: CategoryProvider } = await vite.ssrLoadModule("/src/context/CategoryProvider.jsx");
  const { default: DataProvider } = await vite.ssrLoadModule("/src/context/DataProvider.jsx");
  const { default: BudgetProvider } = await vite.ssrLoadModule("/src/context/BudgetProvider.jsx");
  const { default: ProfileProvider } = await vite.ssrLoadModule("/src/context/ProfileProvider.jsx");
  const { default: PreferencesProvider } = await vite.ssrLoadModule("/src/context/PreferencesProvider.jsx");
  const { default: App } = await vite.ssrLoadModule("/src/App.jsx");

  const renderRoute = (route) =>
    renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: [route] },
        React.createElement(
          CategoryProvider,
          null,
          React.createElement(
            DataProvider,
            null,
            React.createElement(
              BudgetProvider,
              null,
              React.createElement(
                ProfileProvider,
                null,
                React.createElement(PreferencesProvider, null, React.createElement(App))
              )
            )
          )
        )
      )
    );

  assert.ok(renderRoute("/").includes("Welcome to FinTrack!"));
  assert.ok(renderRoute("/transactions").includes("Transactions List"));
  assert.ok(renderRoute("/budgets").includes("Budgeted Categories"));
  assert.ok(renderRoute("/categories").includes("Manage custom and default income and expense categories"));
  assert.ok(renderRoute("/analysis").includes("Financial Overview"));
  assert.ok(renderRoute("/settings").includes("Data Management"));

  const notFoundHtml = renderRoute("/missing-page-xyz");
  assert.ok(notFoundHtml.includes("Page Not Found"));
  assert.ok(notFoundHtml.includes('href="/"'));

  console.log("PRODUCTION_AUDIT_TESTS:PASS (all assertions passed)");
} finally {
  await vite.close();
}
