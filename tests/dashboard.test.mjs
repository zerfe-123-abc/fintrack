import assert from "node:assert/strict";
import { createDefaultCategories } from "../src/constants/defaultCategories.js";
import {
  getDashboardMonthSummary,
  getPreviousMonthComparison,
  getRecentMonthTransactions,
  getRollingSixMonthTrend
} from "../src/utils/dashboardCalculations.js";
import { shiftMonthKey } from "../src/utils/date.js";

let categories = [
  ...createDefaultCategories("2025-01-01T00:00:00.000Z"),
  {
    id: "cat_custom_archived",
    name: "Legacy Travel",
    type: "expense",
    color: "#eab308",
    isDefault: false,
    isArchived: true,
    archivedAt: "2025-12-20T00:00:00.000Z",
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2025-12-20T00:00:00.000Z"
  },
  {
    id: "cat_custom_pets",
    name: "Pets",
    type: "expense",
    color: "#0ea5e9",
    isDefault: false,
    isArchived: false,
    archivedAt: null,
    createdAt: "2025-01-01T00:00:00.000Z",
    updatedAt: "2025-01-01T00:00:00.000Z"
  }
];

const budgetsState = {
  monthly: {
    // 2025-12: income 4000, budgets 1000 + 500 = 1500
    "2025-12": { cat_exp_food: 1000, cat_exp_transport: 500 },
    // 2026-01: budgets 2500 + 500 = 3000 (exceeds income of 2000!)
    "2026-01": { cat_exp_food: 2500, cat_exp_transport: 500 },
    // 2026-03: zero-income month with planned budget 1000
    "2026-03": { cat_exp_food: 1000 }
  },
  initializedMonths: ["2025-12", "2026-01", "2026-03"]
};

const transactions = [
  // 2025-01 (different year than 2026-01, must NOT combine in 6-month trend!)
  { id: 1, title: "Old Jan Income", amount: "9000", categoryId: "cat_inc_salary", category: "Salary", type: "income", date: "2025-01-10" },
  // 2025-09 (inside 6-month window ending 2026-01)
  { id: 2, title: "Sep Freelance", amount: "1200", categoryId: "cat_inc_freelance", category: "Freelance", type: "income", date: "2025-09-15" },
  // 2025-12: Income 4000, Food 600 (budgeted), Legacy Travel 300 (archived & unbudgeted), Pets 100 (unbudgeted)
  { id: 3, title: "Dec Salary", amount: "4000", categoryId: "cat_inc_salary", category: "Salary", type: "income", date: "2025-12-01" },
  { id: 4, title: "Dec Groceries", amount: "600", categoryId: "cat_exp_food", category: "Food", type: "expense", date: "2025-12-05" },
  { id: 5, title: "Dec Trip", amount: "300", categoryId: "cat_custom_archived", category: "Legacy Travel", type: "expense", date: "2025-12-10" },
  { id: 6, title: "Dec Vet", amount: "100", categoryId: "cat_custom_pets", category: "Pets", type: "expense", date: "2025-12-12" },
  // 2026-01: Income 2000, Food 2700 (over budget 2500), Transport 400, Pets 200 (unbudgeted), plus extra tx for >5 recent check
  { id: 7, title: "Jan Salary", amount: "2000", categoryId: "cat_inc_salary", category: "Salary", type: "income", date: "2026-01-01" },
  { id: 8, title: "Jan Groceries 1", amount: "1500", categoryId: "cat_exp_food", category: "Food", type: "expense", date: "2026-01-03" },
  { id: 9, title: "Jan Groceries 2", amount: "1200", categoryId: "cat_exp_food", category: "Food", type: "expense", date: "2026-01-10" },
  { id: 10, title: "Jan Bus", amount: "400", categoryId: "cat_exp_transport", category: "Transport", type: "expense", date: "2026-01-15" },
  { id: 11, title: "Jan Pet Food", amount: "150", categoryId: "cat_custom_pets", category: "Pets", type: "expense", date: "2026-01-20" },
  { id: 12, title: "Jan Pet Toy", amount: "50", categoryId: "cat_custom_pets", category: "Pets", type: "expense", date: "2026-01-25" },
  // 2026-02: Income only, no expenses
  { id: 13, title: "Feb Salary", amount: "3500", categoryId: "cat_inc_salary", category: "Salary", type: "income", date: "2026-02-01" },
  // 2026-03: Expenses only, no income
  { id: 14, title: "Mar Groceries", amount: "450", categoryId: "cat_exp_food", category: "Food", type: "expense", date: "2026-03-04" }
];

// 1, 5, 8. Month with income, budgeted & unbudgeted expenses, and archived category (2025-12)
const dec = getDashboardMonthSummary("2025-12", transactions, categories, budgetsState);
assert.equal(dec.totalIncome, 4000);
assert.equal(dec.totalExpenses, 1000); // 600 + 300 + 100
assert.equal(dec.availableBalance, 3000); // 4000 - 1000 (unbudgeted reduces available balance!)
assert.equal(dec.totalPlannedBudget, 1500);
assert.equal(dec.budgetSummary.budgetedSpending, 600);
assert.equal(dec.budgetSummary.unbudgetedSpending, 400); // 300 archived + 100 pets
assert.equal(dec.budgetRemaining, 900); // 1500 - 600 (unbudgeted does NOT reduce budgetRemaining!)
assert.equal(dec.budgetAllocationPercentage, 37.5);
assert.equal(dec.budgetsExceedIncome, false);
const archivedInBreakdown = dec.expenseBreakdown.find((b) => b.categoryId === "cat_custom_archived");
assert.ok(archivedInBreakdown, "Archived category must appear in historical breakdown");
assert.equal(archivedInBreakdown.isArchived, true);
assert.equal(archivedInBreakdown.amount, 300);

// 2. Month with income but no expenses (2026-02)
const feb = getDashboardMonthSummary("2026-02", transactions, categories, budgetsState);
assert.equal(feb.totalIncome, 3500);
assert.equal(feb.totalExpenses, 0);
assert.equal(feb.availableBalance, 3500);
assert.equal(feb.expenseBreakdown.length, 0);

// 3. Month with expenses but no income (2026-03)
const mar = getDashboardMonthSummary("2026-03", transactions, categories, budgetsState);
assert.equal(mar.totalIncome, 0);
assert.equal(mar.totalExpenses, 450);
assert.equal(mar.availableBalance, -450);
assert.equal(mar.budgetAllocationPercentage, null); // safe zero-income handling, never Infinity/NaN
assert.equal(mar.budgetsExceedIncome, true);

// 4. Month with no transactions (2026-04)
const apr = getDashboardMonthSummary("2026-04", transactions, categories, budgetsState);
assert.equal(apr.totalIncome, 0);
assert.equal(apr.totalExpenses, 0);
assert.equal(apr.availableBalance, 0);
assert.equal(apr.expenseBreakdown.length, 0);
assert.equal(getRecentMonthTransactions("2026-04", transactions, 5).length, 0);

// 6 & 7. Planned budgets exceeding income AND actual expenses exceeding planned budgets (2026-01)
const jan = getDashboardMonthSummary("2026-01", transactions, categories, budgetsState);
assert.equal(jan.totalIncome, 2000);
assert.equal(jan.totalPlannedBudget, 3000);
assert.equal(jan.budgetAllocationPercentage, 150);
assert.equal(jan.budgetsExceedIncome, true);
assert.equal(jan.budgetSummary.budgetedSpending, 3100); // 2700 + 400
assert.equal(jan.budgetSummary.unbudgetedSpending, 200); // 150 + 50
assert.equal(jan.totalExpenses, 3300);
assert.equal(jan.availableBalance, -1300); // 2000 - 3300
assert.equal(jan.budgetRemaining, -100); // 3000 - 3100
assert.equal(jan.budgetSummary.overBudgetItems.length, 1);
assert.equal(jan.budgetSummary.overBudgetItems[0].categoryId, "cat_exp_food");

// 9 & 10. Previous month comparisons (including no-data month & Dec -> Jan year boundary)
const decComp = getPreviousMonthComparison("2025-12", transactions); // prev 2025-11 has no data
assert.equal(decComp.previousMonthKey, "2025-11");
assert.equal(decComp.income.hasPreviousData, false);
assert.equal(decComp.income.message, "No previous-month data.");
assert.equal(decComp.expense.hasPreviousData, false);
assert.equal(decComp.expense.message, "No previous-month data.");

const janComp = getPreviousMonthComparison("2026-01", transactions); // prev 2025-12: income 4000->2000 (-50%), exp 1000->3300 (+230%)
assert.equal(janComp.previousMonthKey, "2025-12");
assert.equal(janComp.income.hasPreviousData, true);
assert.equal(janComp.income.percentageChange, -50);
assert.equal(janComp.expense.hasPreviousData, true);
assert.equal(janComp.expense.percentageChange, 230);

// Zero-baseline expense month (2026-03 compared to 2026-02 which had 0 expenses)
const marComp = getPreviousMonthComparison("2026-03", transactions);
assert.equal(marComp.income.hasPreviousData, true);
assert.equal(marComp.income.percentageChange, -100); // 3500 -> 0
assert.equal(marComp.expense.hasPreviousData, false); // prev expense was 0 -> safe no division by zero
assert.equal(marComp.expense.message, "No previous-month data.");

// Year-boundary navigation
assert.equal(shiftMonthKey("2025-12", 1), "2026-01");
assert.equal(shiftMonthKey("2026-01", -1), "2025-12");

// 11. Recent transactions scoped to selected month (limit 5, newest first)
const janRecent = getRecentMonthTransactions("2026-01", transactions, 5);
assert.equal(janRecent.length, 5);
assert.deepEqual(
  janRecent.map((t) => t.id),
  [12, 11, 10, 9, 8]
);
const decRecent = getRecentMonthTransactions("2025-12", transactions, 5);
assert.equal(decRecent.length, 4);
assert.deepEqual(
  decRecent.map((t) => t.id),
  [6, 5, 4, 3]
);

// 12. Rolling 6-month trend covers selected month + 5 preceding months with zero fills & distinct years
const janTrend = getRollingSixMonthTrend("2026-01", transactions);
assert.equal(janTrend.length, 6);
assert.deepEqual(
  janTrend.map((m) => m.monthKey),
  ["2025-08", "2025-09", "2025-10", "2025-11", "2025-12", "2026-01"]
);
assert.equal(janTrend[0].income, 0); // Aug 2025 zero fill
assert.equal(janTrend[1].income, 1200); // Sep 2025
assert.equal(janTrend[4].income, 4000); // Dec 2025
assert.equal(janTrend[4].expense, 1000); // Dec 2025
assert.equal(janTrend[5].income, 2000); // Jan 2026 (2025-01's 9000 NOT included!)
assert.equal(janTrend[5].expense, 3300);

console.log("PHASE3A_DASHBOARD_TESTS:PASS (all 12 scenarios verified)");
