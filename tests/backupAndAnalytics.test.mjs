import assert from "node:assert/strict";
import { createDefaultCategories } from "../src/constants/defaultCategories.js";
import {
  createBackupPayload,
  FINTRACK_BACKUP_APP,
  FINTRACK_BACKUP_VERSION,
  restoreValidatedBackup,
  validateBackup
} from "../src/utils/backup.js";
import { calculateMonthlyAverageIncomeExpense } from "../src/utils/calculations.js";
import { writeStorageJSON } from "../src/utils/storage.js";

function createMockLocalStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
    snapshot: () => Object.fromEntries(store.entries())
  };
}

function createSampleData() {
  const categories = [
    ...createDefaultCategories("2026-01-01T00:00:00.000Z"),
    {
      id: "cat_custom_archived",
      name: "Old Hobby",
      type: "expense",
      color: "#eab308",
      isDefault: false,
      isArchived: true,
      archivedAt: "2026-05-01T00:00:00.000Z",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-05-01T00:00:00.000Z"
    }
  ];

  const transactions = [
    {
      id: 1001,
      title: "Monthly Salary",
      amount: "5000",
      categoryId: "cat_inc_salary",
      category: "Salary",
      type: "income",
      description: "Main job",
      date: "2026-11-01"
    },
    {
      id: 1002,
      title: "Hobby Kit",
      amount: "120.50",
      categoryId: "cat_custom_archived",
      category: "Old Hobby",
      type: "expense",
      description: "Historical archived purchase",
      date: "2026-11-12"
    }
  ];

  const budgets = {
    monthly: {
      "2026-10": { cat_exp_food: 3000 },
      "2026-11": { cat_exp_food: 3500, cat_exp_transport: 1200 }
    },
    initializedMonths: ["2026-10", "2026-11"]
  };

  const preferences = {
    currency: "USD",
    dateFormat: "YYYY-MM-DD",
    theme: "dark"
  };

  const profile = {
    name: "Rahel",
    color: "Blue"
  };

  return { transactions, categories, budgets, preferences, profile };
}

// 1 & 2. Export contains all five sections and preserves archived categories & complete budget history
const sample = createSampleData();
const exported = createBackupPayload(sample);
assert.equal(exported.app, FINTRACK_BACKUP_APP);
assert.equal(exported.backupVersion, FINTRACK_BACKUP_VERSION);
assert.ok(typeof exported.exportedAt === "string" && exported.exportedAt.length > 0);
assert.deepEqual(Object.keys(exported.data).sort(), [
  "budgets",
  "categories",
  "preferences",
  "profile",
  "transactions"
]);
assert.equal(
  exported.data.categories.find((c) => c.id === "cat_custom_archived")?.isArchived,
  true
);
assert.deepEqual(exported.data.budgets, sample.budgets);
assert.deepEqual(exported.data.transactions, sample.transactions);
assert.deepEqual(exported.data.preferences, sample.preferences);
assert.deepEqual(exported.data.profile, sample.profile);

// 3. Export/import round-trip restores the same data
const serialized = JSON.stringify(exported);
const roundTripValidation = validateBackup(serialized);
assert.equal(roundTripValidation.ok, true);
assert.deepEqual(roundTripValidation.data, exported.data);

// 4. Invalid JSON is rejected
const invalidJsonResult = validateBackup("{broken json");
assert.equal(invalidJsonResult.ok, false);

// 5. Wrong application identifier is rejected
const wrongApp = createBackupPayload(sample);
wrongApp.app = "OtherApp";
assert.equal(validateBackup(wrongApp).ok, false);

// 6. Unsupported backup version is rejected
const wrongVersion = createBackupPayload(sample);
wrongVersion.backupVersion = 2;
assert.equal(validateBackup(wrongVersion).ok, false);

// 7. Missing data sections are rejected
for (const key of ["transactions", "categories", "budgets", "preferences", "profile"]) {
  const missingSection = createBackupPayload(sample);
  delete missingSection.data[key];
  assert.equal(validateBackup(missingSection).ok, false, `Missing ${key} must be rejected`);
}

// 8. Invalid preferences and profile values are rejected
const badCurrency = createBackupPayload(sample);
badCurrency.data.preferences.currency = "INVALID_CURRENCY";
assert.equal(validateBackup(badCurrency).ok, false);

const badTheme = createBackupPayload(sample);
badTheme.data.preferences.theme = "sepia";
assert.equal(validateBackup(badTheme).ok, false);

const badDateFormat = createBackupPayload(sample);
badDateFormat.data.preferences.dateFormat = "DD.MM.YY";
assert.equal(validateBackup(badDateFormat).ok, false);

const badProfileName = createBackupPayload(sample);
badProfileName.data.profile.name = "   ";
assert.equal(validateBackup(badProfileName).ok, false);

const badProfileColor = createBackupPayload(sample);
badProfileColor.data.profile.color = "NeonGreen";
assert.equal(validateBackup(badProfileColor).ok, false);

// 9. Invalid transaction/category relationships and invalid budget category references are rejected
const unknownCatTx = createBackupPayload(sample);
unknownCatTx.data.transactions[0].categoryId = "cat_does_not_exist";
assert.equal(validateBackup(unknownCatTx).ok, false);

const mismatchedTypeTx = createBackupPayload(sample);
mismatchedTypeTx.data.transactions[0].categoryId = "cat_exp_food"; // income tx pointing to expense category
assert.equal(validateBackup(mismatchedTypeTx).ok, false);

const incomeBudget = createBackupPayload(sample);
incomeBudget.data.budgets.monthly["2026-11"].cat_inc_salary = 1000;
assert.equal(validateBackup(incomeBudget).ok, false);

// 10, 11 & 12. Atomic validation before provider updates; dark theme applied on success
globalThis.localStorage = createMockLocalStorage();
const initialState = {
  categories: createDefaultCategories("2026-01-01T00:00:00.000Z"),
  transactions: [],
  budgets: { monthly: {}, initializedMonths: [] },
  preferences: { currency: "ETB", dateFormat: "DD/MM/YYYY", theme: "light" },
  profile: { name: "User", color: "Gray" }
};
writeStorageJSON("categories", initialState.categories);
writeStorageJSON("transaction", initialState.transactions);
writeStorageJSON("budgets", initialState.budgets);
writeStorageJSON("preferenceData", initialState.preferences);
writeStorageJSON("profileData", initialState.profile);

const beforeRejectSnapshot = globalThis.localStorage.snapshot();
let providerCalls = 0;
let appliedThemeClass = "light";

const actions = {
  importCategories: (cats) => {
    providerCalls += 1;
    initialState.categories = cats;
    writeStorageJSON("categories", cats);
  },
  importTransactions: (txs) => {
    providerCalls += 1;
    initialState.transactions = txs;
    writeStorageJSON("transaction", txs);
  },
  importBudgets: (b) => {
    providerCalls += 1;
    initialState.budgets = b;
    writeStorageJSON("budgets", b);
  },
  importPreferences: (prefs) => {
    providerCalls += 1;
    initialState.preferences = prefs;
    writeStorageJSON("preferenceData", prefs);
    appliedThemeClass = prefs.theme;
  },
  importProfile: (prof) => {
    providerCalls += 1;
    initialState.profile = prof;
    writeStorageJSON("profileData", prof);
  }
};

// Rejected backup must not call ANY provider or change localStorage
const rejectedRestore = restoreValidatedBackup(mismatchedTypeTx, actions);
assert.equal(rejectedRestore.ok, false);
assert.equal(providerCalls, 0);
assert.deepEqual(globalThis.localStorage.snapshot(), beforeRejectSnapshot);
assert.equal(appliedThemeClass, "light");

// Successful backup updates all 5 sections and applies dark theme
const acceptedRestore = restoreValidatedBackup(serialized, actions);
assert.equal(acceptedRestore.ok, true);
assert.equal(providerCalls, 5);
assert.deepEqual(initialState.categories, sample.categories);
assert.deepEqual(initialState.transactions, sample.transactions);
assert.deepEqual(initialState.budgets, sample.budgets);
assert.deepEqual(initialState.preferences, sample.preferences);
assert.deepEqual(initialState.profile, sample.profile);
assert.equal(appliedThemeClass, "dark");
assert.equal(JSON.parse(globalThis.localStorage.getItem("preferenceData")).theme, "dark");

// 13. Analytics monthly average treats January 2025 and January 2026 as separate months
const multiYearTransactions = [
  { id: 1, title: "Jan 2025 Income", amount: "1000", type: "income", date: "2025-01-15" },
  { id: 2, title: "Jan 2026 Income", amount: "3000", type: "income", date: "2026-01-15" },
  { id: 3, title: "Jan 2025 Expense", amount: "200", type: "expense", date: "2025-01-20" },
  { id: 4, title: "Jan 2026 Expense", amount: "600", type: "expense", date: "2026-01-20" }
];
assert.equal(calculateMonthlyAverageIncomeExpense(multiYearTransactions, "income"), 2000);
assert.equal(calculateMonthlyAverageIncomeExpense(multiYearTransactions, "expense"), 400);

console.log("PHASE2E_TESTS:PASS (all 13 scenarios verified)");
