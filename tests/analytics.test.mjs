import assert from "node:assert/strict";
import { createDefaultCategories } from "../src/constants/defaultCategories.js";
import {
  calculateAnalyticsReport,
  resolveAnalyticsPeriod
} from "../src/utils/analyticsCalculations.js";

const now = new Date(2026, 1, 15); // 2026-02-15 (tests Dec <-> Jan year boundary!)

const categories = [
  ...createDefaultCategories("2025-01-01T00:00:00.000Z"),
  {
    id: "cat_exp_archived",
    name: "Old Club",
    type: "expense",
    color: "#eab308",
    isDefault: false,
    isArchived: true,
    archivedAt: "2026-01-20T00:00:00.000Z",
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2026-01-20T00:00:00.000Z"
  },
  {
    id: "cat_exp_pets",
    name: "Pets",
    type: "expense",
    color: "#0ea5e9",
    isDefault: false,
    isArchived: false,
    archivedAt: null,
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2025-01-01T00:00:00.000Z"
  },
  {
    id: "cat_inc_bonus",
    name: "Year Bonus",
    type: "income",
    color: "#10b981",
    isDefault: false,
    isArchived: false,
    archivedAt: null,
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2025-01-01T00:00:00.000Z"
  }
];

const budgetsState = {
  monthly: {
    "2025-12": { cat_exp_food: 1000 },
    "2026-01": { cat_exp_food: 1000, cat_exp_transport: 500 },
    "2026-02": { cat_exp_food: 1200, cat_exp_transport: 500 }
  },
  initializedMonths: ["2025-12", "2026-01", "2026-02"]
};

const transactions = [
  // 2025-01 (previous year calendar month identical in name to 2026-01)
  { id: 1, title: "2025 Jan Salary", amount: "1000", categoryId: "cat_inc_salary", type: "income", date: "2025-01-10" },
  { id: 2, title: "2025 Jan Food", amount: "400", categoryId: "cat_exp_food", type: "expense", date: "2025-01-15" },
  // 2025-10 (inside previous 3-month window for last3: 2025-09..2025-11)
  { id: 3, title: "Oct Freelance", amount: "600", categoryId: "cat_inc_freelance", type: "income", date: "2025-10-05" },
  { id: 4, title: "Oct Food", amount: "300", categoryId: "cat_exp_food", type: "expense", date: "2025-10-12" },
  // 2025-12 (last3: 2025-12, 2026-01, 2026-02) - income-only? Let's add expense-only in 2026-01, income-only in 2025-12!
  { id: 5, title: "Dec Salary", amount: "3000", categoryId: "cat_inc_salary", type: "income", date: "2025-12-01" },
  // 2026-01: expense-only month (includes budgeted + unbudgeted + archived!)
  { id: 6, title: "Jan Groceries", amount: "1300", categoryId: "cat_exp_food", type: "expense", date: "2026-01-05" },
  { id: 7, title: "Jan Bus", amount: "200", categoryId: "cat_exp_transport", type: "expense", date: "2026-01-10" },
  { id: 8, title: "Jan Pets", amount: "250", categoryId: "cat_exp_pets", type: "expense", date: "2026-01-15" },
  { id: 9, title: "Jan Archived Club", amount: "150", categoryId: "cat_exp_archived", type: "expense", date: "2026-01-20" },
  // 2026-02: mixed income (salary + bonus) and zero expenses
  { id: 10, title: "Feb Salary", amount: "2000", categoryId: "cat_inc_salary", type: "income", date: "2026-02-01" },
  { id: 11, title: "Feb Bonus", amount: "1000", categoryId: "cat_inc_bonus", type: "income", date: "2026-02-10" }
];

// 1 & 11. Last 3, 6, 12 months period resolution across year boundaries
const p3 = resolveAnalyticsPeriod("last3", { now, transactions });
assert.deepEqual(p3.months, ["2025-12", "2026-01", "2026-02"]);
assert.deepEqual(p3.previous.months, ["2025-09", "2025-10", "2025-11"]);

const p6 = resolveAnalyticsPeriod("last6", { now, transactions });
assert.equal(p6.months.length, 6);
assert.equal(p6.months[0], "2025-09");
assert.equal(p6.months[5], "2026-02");
assert.equal(p6.previous.months.length, 6);
assert.equal(p6.previous.months[0], "2025-03");
assert.equal(p6.previous.months[5], "2025-08");

const p12 = resolveAnalyticsPeriod("last12", { now, transactions });
assert.equal(p12.months.length, 12);
assert.equal(p12.months[0], "2025-03");
assert.equal(p12.months[11], "2026-02");
assert.equal(p12.previous.months[0], "2024-03");
assert.equal(p12.previous.months[11], "2025-02");

// 2 & 10. This year vs previous calendar year & All time
const pYear = resolveAnalyticsPeriod("thisYear", { now, transactions });
assert.deepEqual(pYear.months, ["2026-01", "2026-02"]);
assert.equal(pYear.previous.months.length, 12);
assert.equal(pYear.previous.months[0], "2025-01");
assert.equal(pYear.previous.months[11], "2025-12");

const pAll = resolveAnalyticsPeriod("allTime", { now, transactions });
assert.equal(pAll.months.length, 14); // 2025-01 .. 2026-02
assert.equal(pAll.months[0], "2025-01");
assert.equal(pAll.months[13], "2026-02");
assert.equal(pAll.previous, null);

// 3. Custom date range & invalid range handling
assert.equal(resolveAnalyticsPeriod("custom", { customStart: "", customEnd: "2026-02-10" }).isValid, false);
const badCustom = resolveAnalyticsPeriod("custom", { customStart: "2026-02-20", customEnd: "2026-02-10" });
assert.equal(badCustom.isValid, false);
assert.equal(badCustom.error, "Start date cannot be after end date.");

const custom10Days = resolveAnalyticsPeriod("custom", {
  customStart: "2026-01-05",
  customEnd: "2026-01-14",
  transactions
});
assert.equal(custom10Days.isValid, true);
assert.equal(custom10Days.previous.startDate, "2025-12-26");
assert.equal(custom10Days.previous.endDate, "2026-01-04");
const customReport = calculateAnalyticsReport(custom10Days, transactions, categories, budgetsState);
assert.equal(customReport.totalExpenses, 1500); // Jan 5 (1300) + Jan 10 (200); Jan 15 & Jan 20 excluded!

// 4, 5, 6, 7, 8, 9. Detailed report checks on Last 6 months (includes empty months: 2025-09, 2025-11!)
const r6 = calculateAnalyticsReport(p6, transactions, categories, budgetsState);
assert.equal(r6.monthCount, 6);
assert.equal(r6.totalIncome, 6600); // Oct 600 + Dec 3000 + Feb 3000
assert.equal(r6.totalExpenses, 2200); // Oct 300 + Jan (1300+200+250+150=1900)
assert.equal(r6.netCashFlow, 4400);
// Averages divide by ALL 6 calendar months (including zero-transaction Sep & Nov!)
assert.equal(r6.averageMonthlyIncome, 1100); // 6600 / 6
assert.equal(r6.averageMonthlyExpenses, 366.67); // 2200 / 6 rounded

// Positive / negative / zero cash-flow months:
// 2025-09: 0 (zero), 2025-10: +300 (pos), 2025-11: 0 (zero), 2025-12: +3000 (pos), 2026-01: -1900 (neg), 2026-02: +3000 (pos)
assert.equal(r6.positiveMonthsCount, 3);
assert.equal(r6.negativeMonthsCount, 1);
assert.equal(r6.zeroMonthsCount, 2);

// Archived category included in historical expense breakdown
const archivedExp = r6.expenseBreakdown.find((c) => c.categoryId === "cat_exp_archived");
assert.ok(archivedExp);
assert.equal(archivedExp.isArchived, true);
assert.equal(archivedExp.amount, 150);

// Income breakdown uses CategoryContext names & colors
assert.equal(r6.incomeBreakdown.length, 3);
assert.equal(r6.incomeBreakdown[0].category, "Salary");
assert.equal(r6.incomeBreakdown[1].category, "Year Bonus");
assert.equal(r6.incomeBreakdown[1].color, "#10b981");

// Budget vs Actual across p6:
// Food budgeted in 2025-12 (1000), 2026-01 (1000), 2026-02 (1200) -> 3200 planned, 1300 spent
// Transport budgeted in 2026-01 (500), 2026-02 (500) -> 1000 planned, 200 spent
// Oct Food (300) occurred before budgets existed in 2025-12 -> unbudgeted!
// Jan Pets (250) & Jan Archived Club (150) -> unbudgeted!
assert.equal(r6.budgetVsActual.totalPlannedBudget, 4200);
assert.equal(r6.budgetVsActual.totalBudgetedSpending, 1500);
assert.equal(r6.budgetVsActual.totalUnbudgetedSpending, 700); // 300 + 250 + 150
assert.equal(
  r6.budgetVsActual.totalBudgetedSpending + r6.budgetVsActual.totalUnbudgetedSpending,
  r6.totalExpenses
);
const foodBva = r6.budgetVsActual.items.find((i) => i.categoryId === "cat_exp_food");
assert.equal(foodBva.plannedBudget, 3200);
assert.equal(foodBva.actualSpending, 1300);

// 10 & 12. Period comparisons, missing previous data, and zero baselines
// p3 (2025-12..2026-02) vs p3.previous (2025-09..2025-11): prev income 600, prev exp 300, prev net 300
const r3 = calculateAnalyticsReport(p3, transactions, categories, budgetsState);
assert.equal(r3.totalIncome, 6000);
assert.equal(r3.totalExpenses, 1900);
assert.equal(r3.periodComparison.income.percentageChange, 900); // (6000-600)/600 * 100
assert.equal(r3.periodComparison.expenses.percentageChange, 533.3); // (1900-300)/300 * 100

// p12 (2025-03..2026-02) vs p12.previous (2024-03..2025-02): prev has 2025-01 (1000 inc, 400 exp), distinct from 2026-01!
const r12 = calculateAnalyticsReport(p12, transactions, categories, budgetsState);
assert.equal(r12.periodComparison.income.previous, 1000);
assert.equal(r12.periodComparison.expenses.previous, 400);

// Missing previous-period data & zero-baseline checks
const zeroPrevPeriod = resolveAnalyticsPeriod("last3", {
  now: new Date(2024, 5, 1), // 2024-06: no transactions at all
  transactions
});
const emptyReport = calculateAnalyticsReport(zeroPrevPeriod, transactions, categories, budgetsState);
assert.equal(emptyReport.totalIncome, 0);
assert.equal(emptyReport.zeroMonthsCount, 3);
assert.equal(emptyReport.periodComparison.income.hasPreviousData, false);
assert.equal(emptyReport.periodComparison.income.message, "No previous-period data.");
assert.equal(emptyReport.periodComparison.expenses.percentageChange, null);

// Zero-expense baseline in previous period (e.g. Feb has 0 expenses -> Mar has 200 expenses)
const zeroBaseTx = [
  { id: 100, title: "Feb Income", amount: "1000", categoryId: "cat_inc_salary", type: "income", date: "2026-02-05" },
  { id: 101, title: "Mar Expense", amount: "200", categoryId: "cat_exp_food", type: "expense", date: "2026-03-05" }
];
const customMar = resolveAnalyticsPeriod("custom", {
  customStart: "2026-03-01",
  customEnd: "2026-03-31",
  transactions: zeroBaseTx
});
const rMar = calculateAnalyticsReport(customMar, zeroBaseTx, categories, budgetsState);
assert.equal(rMar.periodComparison.expenses.hasPreviousData, true);
assert.equal(rMar.periodComparison.expenses.previous, 0);
assert.equal(rMar.periodComparison.expenses.percentageChange, null); // no division by 0!

console.log("PHASE3B_ANALYTICS_TESTS:PASS (all 12 scenarios verified)");
