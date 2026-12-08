import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createDefaultCategories } from "../src/constants/defaultCategories.js";

const require = createRequire("file:///C:/Users/RICH/FinTrack/package.json");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { MemoryRouter } = require("react-router-dom");
const { createServer } = await import(
  "file:///C:/Users/RICH/FinTrack/node_modules/vite/dist/node/index.js"
);

const store = new Map();
const categories = createDefaultCategories("2026-01-01T00:00:00.000Z");
const sampleTx = [
  {
    id: 1,
    title: "Salary",
    description: "Monthly payroll",
    amount: "5000",
    categoryId: "cat_inc_salary",
    category: "Salary",
    type: "income",
    date: "2026-12-01"
  },
  {
    id: 2,
    title: "Coffee",
    description: "Morning espresso",
    amount: "5.50",
    categoryId: "cat_exp_food",
    category: "Food",
    type: "expense",
    date: "2026-12-02"
  }
];
store.set("categories", JSON.stringify(categories));
store.set("transaction", JSON.stringify(sampleTx));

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

  const { default: MainLayout } = await vite.ssrLoadModule("/src/components/layout/MainLayout.jsx");
  const { default: Navbar } = await vite.ssrLoadModule("/src/components/layout/Navbar.jsx");
  const { default: Sidebar } = await vite.ssrLoadModule("/src/components/layout/Sidebar.jsx");
  const { default: Dashboard } = await vite.ssrLoadModule("/src/pages/Dashboard.jsx");
  const { default: Categories } = await vite.ssrLoadModule("/src/pages/Categories.jsx");
  const { default: Settings } = await vite.ssrLoadModule("/src/pages/Settings.jsx");
  const { default: Transactions } = await vite.ssrLoadModule("/src/pages/Transactions.jsx");
  const { default: ClearAllDialog } = await vite.ssrLoadModule("/src/components/settings/ClearAllDialog.jsx");
  const { default: DeleteDialog } = await vite.ssrLoadModule("/src/components/transactions/DeleteDialog.jsx");
  const { default: TransactionForm } = await vite.ssrLoadModule("/src/components/transactions/TransactionForm.jsx");
  const { default: TransactionRow } = await vite.ssrLoadModule("/src/components/transactions/TransactionRow.jsx");
  const { default: CategoryFormModal } = await vite.ssrLoadModule("/src/components/categories/CategoryFormModal.jsx");
  const { default: BudgetFormModal } = await vite.ssrLoadModule("/src/components/budgets/BudgetFormModal.jsx");
  const { default: CategoryBudgetRow } = await vite.ssrLoadModule("/src/components/budgets/CategoryBudgetRow.jsx");

  const wrap = (child, route = "/") =>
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
                React.createElement(PreferencesProvider, null, child)
              )
            )
          )
        )
      )
    );

  // 1. Navbar mobile-only + accessible menu button
  const navbarClosedHtml = wrap(
    React.createElement(Navbar, { isSidebarOpen: false, setIsSidebarOpen: () => {} })
  );
  assert.ok(navbarClosedHtml.includes("md:hidden"));
  assert.ok(navbarClosedHtml.includes("sticky top-0 z-30"));
  assert.ok(navbarClosedHtml.includes('aria-label="Open navigation menu"'));
  assert.ok(navbarClosedHtml.includes('aria-expanded="false"'));

  // 1b. MainLayout keeps square outer edges with vertically inset, left-rounded main panel & single-scroll layout
  const layoutHtml = wrap(React.createElement(MainLayout));
  assert.ok(layoutHtml.includes('<div class="min-h-dvh flex flex-col bg-sidebar text-ink">'));
  assert.ok(layoutHtml.includes('<div class="flex-1 min-w-0 flex flex-col md:py-4">'));
  assert.ok(layoutHtml.includes('<main class="flex-1 min-w-0 bg-app text-ink md:rounded-l-3xl'));
  assert.equal(layoutHtml.includes("md:pr-3"), false);
  assert.equal(layoutHtml.includes("md:rounded-3xl"), false);
  assert.equal(layoutHtml.includes("h-screen"), false);
  assert.equal(layoutHtml.includes('<main class="flex-1 overflow-y-auto'), false);

  // 2. Sidebar drawer backdrop + nav labels + unified deep-teal presentation
  const sidebarClosedHtml = wrap(
    React.createElement(Sidebar, { isSidebarOpen: false, setIsSidebarOpen: () => {} }),
    "/transactions"
  );
  assert.ok(sidebarClosedHtml.includes('aria-label="Main navigation"'));
  assert.ok(sidebarClosedHtml.includes(">Transactions<"));
  assert.ok(sidebarClosedHtml.includes("bg-sidebar"));
  assert.ok(sidebarClosedHtml.includes("md:sticky"));
  assert.ok(sidebarClosedHtml.includes("md:top-0"));
  assert.ok(sidebarClosedHtml.includes("md:h-dvh"));
  assert.ok(sidebarClosedHtml.includes("md:shrink-0"));
  assert.ok(sidebarClosedHtml.includes("md:border-r-0"));
  assert.ok(sidebarClosedHtml.includes("md:shadow-none"));
  assert.equal(sidebarClosedHtml.includes("md:rounded-2xl"), false);
  assert.equal(sidebarClosedHtml.includes("rounded-r-2xl"), false);
  assert.ok(sidebarClosedHtml.includes("bg-white/12 text-white font-semibold"));
  assert.ok(sidebarClosedHtml.includes("text-emerald-brand"));
  assert.ok(sidebarClosedHtml.includes(">Navigation<"));
  assert.ok(sidebarClosedHtml.includes(">User Account<"));
  assert.equal(sidebarClosedHtml.includes("bg-black/45 backdrop-blur-[1px] z-40 md:hidden"), false);

  const sidebarOpenHtml = wrap(
    React.createElement(Sidebar, { isSidebarOpen: true, setIsSidebarOpen: () => {} })
  );
  assert.ok(sidebarOpenHtml.includes('bg-black/45 backdrop-blur-[1px] z-40 md:hidden'));
  assert.ok(sidebarOpenHtml.includes('aria-label="Close navigation menu"'));

  // 3. Settings sections: Profile, Appearance, Preferences, Data Management, About
  const settingsHtml = wrap(React.createElement(Settings));
  assert.ok(settingsHtml.includes('alt="FinTrack logo"'));
  assert.equal(settingsHtml.includes(">logo<"), false);
  assert.equal(settingsHtml.includes("experiance"), false);
  assert.equal(settingsHtml.includes("This section cannot be undone"), false);
  assert.ok(settingsHtml.includes("This action cannot be undone"));
  assert.ok(settingsHtml.includes('id="export-data"'));
  assert.ok(settingsHtml.includes('id="import-data"'));
  assert.ok(settingsHtml.includes('id="clear-all"'));
  assert.ok(settingsHtml.includes('aria-label="Select Blue avatar color"'));
  assert.ok(settingsHtml.includes(">Appearance<"));
  assert.ok(settingsHtml.includes('aria-label="Theme selection"'));
  assert.ok(settingsHtml.includes(">Selected<"));
  assert.ok(settingsHtml.includes(">Preferences<"));
  assert.ok(settingsHtml.includes(">Save Preferences<"));
  assert.ok(settingsHtml.includes(">Export Backup<"));
  assert.ok(settingsHtml.includes(">Import Backup<"));
  assert.ok(settingsHtml.includes(">Clear All Data<"));
  assert.ok(settingsHtml.includes(">Version 1.0.0<"));

  // 4. ClearAllDialog copy & accessibility
  const clearHtml = wrap(
    React.createElement(ClearAllDialog, { onClose: () => {}, onConfirm: () => {} })
  );
  assert.ok(clearHtml.includes('role="dialog"'));
  assert.ok(clearHtml.includes('aria-modal="true"'));
  assert.ok(clearHtml.includes("monthly budgets"));
  assert.ok(clearHtml.includes("custom categories"));
  assert.ok(clearHtml.includes("This action cannot be undone."));

  // 5. All dialogs use role="dialog" + aria-modal="true" + aria-labelledby
  const deleteHtml = wrap(
    React.createElement(DeleteDialog, { id: 1, onClose: () => {} })
  );
  assert.ok(deleteHtml.includes('role="dialog"'));
  assert.ok(deleteHtml.includes('aria-modal="true"'));
  assert.equal(deleteHtml.includes("cann't"), false);

  const txFormHtml = wrap(
    React.createElement(TransactionForm, { onClose: () => {}, id: null, setEditId: () => {} })
  );
  assert.ok(txFormHtml.includes('role="dialog"'));
  assert.ok(txFormHtml.includes("<fieldset>"));
  assert.ok(txFormHtml.includes("<legend"));

  const catFormHtml = wrap(
    React.createElement(CategoryFormModal, { type: "expense", onClose: () => {} })
  );
  assert.ok(catFormHtml.includes('role="dialog"'));
  assert.ok(catFormHtml.includes('aria-labelledby="category-modal-title"'));

  const budgetFormHtml = wrap(
    React.createElement(BudgetFormModal, {
      monthKey: "2026-12",
      eligibleCategories: categories.filter((c) => c.type === "expense"),
      onClose: () => {}
    })
  );
  assert.ok(budgetFormHtml.includes('role="dialog"'));
  assert.ok(budgetFormHtml.includes('aria-labelledby="budget-modal-title"'));

  // 6. Transactions search aria-label, Reset Filters hidden by default, and no nested vertical scroll cap
  const txPageHtml = wrap(React.createElement(Transactions), "/transactions");
  assert.ok(txPageHtml.includes('aria-label="Search transactions"'));
  assert.equal(txPageHtml.includes("Reset Filters"), false);
  assert.ok(txPageHtml.includes("overflow-x-auto"));
  assert.equal(txPageHtml.includes("max-h-[700px]"), false);
  assert.equal(txPageHtml.includes("overflow-y-auto"), false);

  // 6b. Dashboard renders cleanly with min-w-0 grid/card wrappers and no nested overflow-y-auto
  const dashboardHtml = wrap(React.createElement(Dashboard), "/");
  assert.ok(dashboardHtml.includes("Welcome to FinTrack!"));
  assert.ok(dashboardHtml.includes("min-w-0"));
  assert.equal(dashboardHtml.includes("overflow-y-auto"), false);

  // 7. TransactionRow non-color income/expense cue & icon button aria-labels
  const txRowHtml = wrap(
    React.createElement(
      "table",
      null,
      React.createElement(
        "tbody",
        null,
        React.createElement(TransactionRow, {
          transaction: sampleTx[0],
          setEditId: () => {},
          setDeleteId: () => {},
          setIsModalOpen: () => {}
        })
      )
    )
  );
  assert.ok(txRowHtml.includes('aria-label="Edit Salary"'));
  assert.ok(txRowHtml.includes('title="Edit Salary"'));
  assert.ok(txRowHtml.includes('aria-label="Delete Salary"'));
  assert.ok(txRowHtml.includes('title="Delete Salary"'));
  assert.ok(txRowHtml.includes("Income: "));
  assert.ok(txRowHtml.includes("+$5,000.00") || txRowHtml.includes("+ETB"));

  // 8. Categories page compact icon-only Edit, Archive/Restore, and Delete action buttons
  const categoriesHtml = wrap(React.createElement(Categories), "/categories");
  assert.ok(categoriesHtml.includes('aria-label="Edit Food category"'));
  assert.ok(categoriesHtml.includes('title="Edit Food category"'));
  assert.ok(categoriesHtml.includes('aria-label="Archive Food category"'));
  assert.ok(categoriesHtml.includes('title="Archive Food category"'));
  assert.ok(categoriesHtml.includes('aria-label="Delete Transport category"'));
  assert.ok(categoriesHtml.includes('title="Delete Transport category"'));
  assert.equal(categoriesHtml.includes("Rename"), false);
  assert.equal(categoriesHtml.includes(">Delete<"), false);
  assert.equal(categoriesHtml.includes(">Archive<"), false);
  assert.equal(categoriesHtml.includes(">Restore<"), false);

  // 9. CategoryBudgetRow compact icon-only Edit and Remove action buttons
  const budgetRowHtml = wrap(
    React.createElement(CategoryBudgetRow, {
      item: {
        categoryId: "cat_exp_food",
        categoryName: "Food",
        color: "#08765C",
        limit: 500,
        spent: 250,
        remaining: 250,
        usagePercentage: 50,
        status: "under",
        isArchived: false
      },
      onEdit: () => {},
      onRemove: () => {}
    })
  );
  assert.ok(budgetRowHtml.includes('aria-label="Edit Food budget"'));
  assert.ok(budgetRowHtml.includes('title="Edit Food budget"'));
  assert.ok(budgetRowHtml.includes('aria-label="Remove Food budget"'));
  assert.ok(budgetRowHtml.includes('title="Remove Food budget"'));
  assert.equal(budgetRowHtml.includes(">Edit<"), false);
  assert.equal(budgetRowHtml.includes(">Remove<"), false);

  // 10. Dashboard Budget Progress limits to 5 prioritized categories and links to /budgets
  const { getCurrentMonthKey } = await vite.ssrLoadModule("/src/utils/date.js");
  const currentMonthKey = getCurrentMonthKey();
  const extraExpenseCategories = [
    ...categories,
    { id: "cat_exp_extra_1", name: "Travel", type: "expense", color: "#08765C", isDefault: false, isArchived: false },
    { id: "cat_exp_extra_2", name: "Subscriptions", type: "expense", color: "#24C77A", isDefault: false, isArchived: false },
    { id: "cat_exp_extra_3", name: "Gifts", type: "expense", color: "#0D9488", isDefault: false, isArchived: false },
    { id: "cat_exp_extra_4", name: "Pets", type: "expense", color: "#064E49", isDefault: false, isArchived: false },
    { id: "cat_exp_extra_5", name: "Fitness", type: "expense", color: "#F59E0B", isDefault: false, isArchived: false },
    { id: "cat_exp_extra_6", name: "Hobbies", type: "expense", color: "#0284C7", isDefault: false, isArchived: false },
    { id: "cat_exp_extra_7", name: "Books", type: "expense", color: "#647C73", isDefault: false, isArchived: false }
  ];
  store.set("categories", JSON.stringify(extraExpenseCategories));
  store.set(
    "budgets",
    JSON.stringify({
      monthly: {
        [currentMonthKey]: {
          cat_exp_extra_1: 100, // 150% over
          cat_exp_extra_2: 100, // 110% over
          cat_exp_extra_3: 100, // 95% near
          cat_exp_extra_4: 100, // 85% near
          cat_exp_extra_5: 100, // 60% under
          cat_exp_extra_6: 100, // 20% under (excluded)
          cat_exp_extra_7: 100  // 0% under (excluded)
        }
      },
      initializedMonths: [currentMonthKey]
    })
  );
  store.set(
    "transaction",
    JSON.stringify([
      { id: 101, title: "Flight", amount: 150, categoryId: "cat_exp_extra_1", category: "Travel", type: "expense", date: `${currentMonthKey}-01` },
      { id: 102, title: "Streaming", amount: 110, categoryId: "cat_exp_extra_2", category: "Subscriptions", type: "expense", date: `${currentMonthKey}-02` },
      { id: 103, title: "Present", amount: 95, categoryId: "cat_exp_extra_3", category: "Gifts", type: "expense", date: `${currentMonthKey}-03` },
      { id: 104, title: "Pet Care", amount: 85, categoryId: "cat_exp_extra_4", category: "Pets", type: "expense", date: `${currentMonthKey}-04` },
      { id: 105, title: "Gym", amount: 60, categoryId: "cat_exp_extra_5", category: "Fitness", type: "expense", date: `${currentMonthKey}-05` },
      { id: 106, title: "Craft", amount: 20, categoryId: "cat_exp_extra_6", category: "Hobbies", type: "expense", date: `${currentMonthKey}-06` }
    ])
  );
  const limitedDashboardHtml = wrap(React.createElement(Dashboard), "/");
  const budgetSectionStart = limitedDashboardHtml.indexOf("Budget Progress");
  const unbudgetedStart = limitedDashboardHtml.indexOf("Unbudgeted Expenses (Tracked Separately)");
  const budgetProgressSlice = limitedDashboardHtml.slice(budgetSectionStart, unbudgetedStart);
  assert.ok(budgetProgressSlice.includes("View All Budgets"));
  assert.ok(budgetProgressSlice.includes('href="/budgets"'));
  assert.ok(budgetProgressSlice.includes("Showing top 5 priority categories of 7"));
  assert.ok(budgetProgressSlice.includes(">Travel<"));
  assert.ok(budgetProgressSlice.includes(">Subscriptions<"));
  assert.ok(budgetProgressSlice.includes(">Gifts<"));
  assert.ok(budgetProgressSlice.includes(">Pets<"));
  assert.ok(budgetProgressSlice.includes(">Fitness<"));
  assert.equal(budgetProgressSlice.includes(">Hobbies<"), false);
  assert.equal(budgetProgressSlice.includes(">Books<"), false);
  assert.ok(budgetProgressSlice.indexOf(">Travel<") < budgetProgressSlice.indexOf(">Subscriptions<"));
  assert.ok(budgetProgressSlice.indexOf(">Subscriptions<") < budgetProgressSlice.indexOf(">Gifts<"));
  assert.ok(budgetProgressSlice.indexOf(">Gifts<") < budgetProgressSlice.indexOf(">Pets<"));
  assert.ok(budgetProgressSlice.indexOf(">Pets<") < budgetProgressSlice.indexOf(">Fitness<"));

  // Check <= 5 budgets renders all without the top-5 overflow note
  store.set(
    "budgets",
    JSON.stringify({
      monthly: {
        [currentMonthKey]: {
          cat_exp_extra_1: 100,
          cat_exp_extra_2: 100,
          cat_exp_extra_3: 100
        }
      },
      initializedMonths: [currentMonthKey]
    })
  );
  const smallBudgetHtml = wrap(React.createElement(Dashboard), "/");
  const smallSlice = smallBudgetHtml.slice(
    smallBudgetHtml.indexOf("Budget Progress"),
    smallBudgetHtml.indexOf("Unbudgeted Expenses (Tracked Separately)")
  );
  assert.ok(smallSlice.includes(">Travel<"));
  assert.ok(smallSlice.includes(">Subscriptions<"));
  assert.ok(smallSlice.includes(">Gifts<"));
  assert.equal(smallSlice.includes("Showing top 5 priority categories"), false);

  // 11. Dashboard omits duplicate Expense Breakdown pie chart while preserving Analytics pie chart
  assert.equal(limitedDashboardHtml.includes("Expense Breakdown"), false);
  assert.equal(limitedDashboardHtml.includes("Full Analytics"), false);
  assert.ok(limitedDashboardHtml.includes("Budget Progress"));
  assert.ok(limitedDashboardHtml.includes("Six-Month Financial Trend"));
  assert.ok(limitedDashboardHtml.includes("Recent Transactions"));

  const { default: Analytics } = await vite.ssrLoadModule("/src/pages/Analytics.jsx");
  const analyticsHtml = wrap(React.createElement(Analytics), "/analysis");
  assert.ok(analyticsHtml.includes("Expense Distribution"));
  assert.ok(analyticsHtml.includes("recharts-responsive-container"));
  assert.equal(analyticsHtml.includes("📭"), false);

  const { default: Budgets } = await vite.ssrLoadModule("/src/pages/Budgets.jsx");
  const budgetsHtml = wrap(React.createElement(Budgets), "/budgets");
  assert.ok(budgetsHtml.includes("Budgeted Categories"));
  assert.ok(budgetsHtml.includes("Categories Without Budgets"));
  assert.equal(budgetsHtml.includes("📭"), false);

  // CustomTooltip formats both amount and percentage for pie breakdown items
  const { default: CustomTooltip } = await vite.ssrLoadModule("/src/components/charts/CustomTooltip.jsx");
  const pieTooltipHtml = wrap(
    React.createElement(CustomTooltip, {
      active: true,
      payload: [
        {
          name: "Food",
          dataKey: "percentage",
          value: 45.2,
          payload: { amount: 450 }
        }
      ]
    })
  );
  assert.ok(pieTooltipHtml.includes("Food"));
  assert.ok(pieTooltipHtml.includes("45.2%"));
  assert.ok(pieTooltipHtml.includes("450"));

  console.log("PHASE4_UIUX_TESTS:PASS (all assertions passed)");
} finally {
  await vite.close();
}
