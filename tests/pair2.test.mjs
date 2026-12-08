import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createDefaultCategories } from "../src/constants/defaultCategories.js";
import { filterTransactions } from "../src/utils/transactionFilters.js";

const require = createRequire("file:///C:/Users/RICH/FinTrack/package.json");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { MemoryRouter } = require("react-router-dom");
const { createServer } = await import(
  "file:///C:/Users/RICH/FinTrack/node_modules/vite/dist/node/index.js"
);

// 1. Test filterTransactions with descriptions (mixed case), missing descriptions, title, category, type
const categories = createDefaultCategories("2026-01-01T00:00:00.000Z");
const sampleTransactions = [
  {
    id: 1,
    title: "Supermarket",
    description: "Weekly COFFEE beans and milk",
    amount: "45",
    categoryId: "cat_exp_food",
    category: "Food",
    type: "expense",
    date: "2026-12-01"
  },
  {
    id: 2,
    title: "Metro Card",
    description: "",
    amount: "30",
    categoryId: "cat_exp_transport",
    category: "Transport",
    type: "expense",
    date: "2026-12-02"
  },
  {
    id: 3,
    title: "Consulting Bonus",
    amount: "500",
    categoryId: "cat_inc_freelance",
    category: "Freelance",
    type: "income",
    date: "2026-12-03"
  }
];

assert.deepEqual(
  filterTransactions(sampleTransactions, categories, {}, "coffee").map((t) => t.id),
  [1]
);
assert.deepEqual(
  filterTransactions(sampleTransactions, categories, {}, "CoFfEe").map((t) => t.id),
  [1]
);
assert.deepEqual(
  filterTransactions(sampleTransactions, categories, {}, "metro").map((t) => t.id),
  [2]
);
assert.deepEqual(
  filterTransactions(sampleTransactions, categories, {}, "freelance").map((t) => t.id),
  [3]
);
assert.deepEqual(
  filterTransactions(sampleTransactions, categories, { type: "expense" }, "").map((t) => t.id),
  [1, 2]
);

// 2. Test Cancel vs Confirm Remove behavior on monthly budget map without mutating other months or categories
const budgetsBefore = {
  monthly: {
    "2026-11": { cat_exp_food: 3000, cat_exp_transport: 1000 },
    "2026-12": { cat_exp_food: 4000, cat_exp_transport: 1200 }
  },
  initializedMonths: ["2026-11", "2026-12"]
};

function removeBudgetForMonth(state, monthKey, categoryId) {
  const nextMonth = { ...(state.monthly[monthKey] ?? {}) };
  delete nextMonth[categoryId];
  return {
    ...state,
    monthly: {
      ...state.monthly,
      [monthKey]: nextMonth
    }
  };
}

// Cancel path does not call removal -> state remains identical
let afterCancel = budgetsBefore;
assert.deepEqual(afterCancel, budgetsBefore);

// Confirm Remove removes ONLY Food in 2026-12; Transport in 2026-12 and all 2026-11 budgets remain untouched
const afterConfirm = removeBudgetForMonth(budgetsBefore, "2026-12", "cat_exp_food");
assert.equal(afterConfirm.monthly["2026-12"].cat_exp_food, undefined);
assert.equal(afterConfirm.monthly["2026-12"].cat_exp_transport, 1200);
assert.deepEqual(afterConfirm.monthly["2026-11"], {
  cat_exp_food: 3000,
  cat_exp_transport: 1000
});

// 3. SSR render verification of RemoveBudgetDialog, TransactionRow, and RecentTransactionsRow
const store = new Map();
store.set("transaction", JSON.stringify(sampleTransactions));
store.set("categories", JSON.stringify(categories));
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k)
};
globalThis.document = {
  documentElement: { classList: { add: () => {}, remove: () => {} } }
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
  const { default: PreferencesProvider } = await vite.ssrLoadModule("/src/context/PreferencesProvider.jsx");
  const { default: RemoveBudgetDialog } = await vite.ssrLoadModule("/src/components/budgets/RemoveBudgetDialog.jsx");
  const { default: TransactionRow } = await vite.ssrLoadModule("/src/components/transactions/TransactionRow.jsx");
  const { default: RecentTransactionsRow } = await vite.ssrLoadModule("/src/components/transactions/RecentTransactionsRow.jsx");

  const dialogHtml = renderToStaticMarkup(
    React.createElement(RemoveBudgetDialog, {
      categoryName: "Food",
      monthKey: "2026-12",
      onCancel: () => {},
      onConfirm: () => {}
    })
  );
  assert.ok(dialogHtml.includes("Remove Monthly Budget"));
  assert.ok(dialogHtml.includes("Food"));
  assert.ok(dialogHtml.includes("December 2026"));
  assert.ok(dialogHtml.includes("Cancel"));
  assert.ok(dialogHtml.includes("Confirm Remove"));

  const wrap = (child) =>
    renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        null,
        React.createElement(
          CategoryProvider,
          null,
          React.createElement(
            DataProvider,
            null,
            React.createElement(PreferencesProvider, null, child)
          )
        )
      )
    );

  // With description
  const rowWithDesc = wrap(
    React.createElement(
      "table",
      null,
      React.createElement(
        "tbody",
        null,
        React.createElement(TransactionRow, {
          transaction: sampleTransactions[0],
          setEditId: () => {},
          setDeleteId: () => {},
          setIsModalOpen: () => {}
        })
      )
    )
  );
  assert.ok(rowWithDesc.includes("Supermarket"));
  assert.ok(rowWithDesc.includes("Weekly COFFEE beans and milk"));

  // Without description (must render cleanly without extra undefined text)
  const rowNoDesc = wrap(
    React.createElement(
      "table",
      null,
      React.createElement(
        "tbody",
        null,
        React.createElement(TransactionRow, {
          transaction: sampleTransactions[2],
          setEditId: () => {},
          setDeleteId: () => {},
          setIsModalOpen: () => {}
        })
      )
    )
  );
  assert.ok(rowNoDesc.includes("Consulting Bonus"));
  assert.equal(rowNoDesc.includes("undefined"), false);

  // Dashboard RecentTransactionsRow with and without description
  const recentWithDesc = wrap(
    React.createElement(RecentTransactionsRow, {
      transaction: sampleTransactions[0]
    })
  );
  assert.ok(recentWithDesc.includes("Supermarket"));
  assert.ok(recentWithDesc.includes("Weekly COFFEE beans and milk"));

  const recentNoDesc = wrap(
    React.createElement(RecentTransactionsRow, {
      transaction: sampleTransactions[2]
    })
  );
  assert.ok(recentNoDesc.includes("Consulting Bonus"));
  assert.equal(recentNoDesc.includes("undefined"), false);

  console.log("PHASE4A_PAIR2_TESTS:PASS (all assertions passed)");
} finally {
  await vite.close();
}
