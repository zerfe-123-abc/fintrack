

export function getMonthlyIncomeExpense(transactions) {
  const grouped = transactions.reduce((acc, transaction) => {
    const month = new Date(transaction.date)
      .toLocaleString("default", {
        month: "short",
        year: "numeric"
      });

    if (!acc[month]) {
      acc[month] = {
        income: 0,
        expense: 0
      }
    }
    if (transaction.type === "income") {
      acc[month].income += Number(transaction.amount)
    }
    if (transaction.type === "expense") {
      acc[month].expense += Number(transaction.amount)
    }

    return acc;
  }, {})
  return Object.entries(grouped).map(([month, values]) => ({
    month,
    income: values.income,
    expense: values.expense
  }))
}

export function getTransactionsByCategory(transactions, type) {
  const filtered = transactions.filter(t => t.type === type);
  const total = filtered.reduce(
    (sum, transaction) => sum + Number(transaction.amount),
    0
  );
  const grouprd = filtered.reduce((acc, transaction) => {
    const category = transaction.category;
    if (!acc[category]) {
      acc[category] = 0
    }
    acc[category] += Number(transaction.amount);
    return acc;
  }, {})
  return Object.entries(grouprd)
    .map(([category, amount]) => (
      {
        category,
        amount,
        percentage:(amount / total) * 100
      }))
}

export function getExpenseMonthly(transactions) {
  const expenses = transactions.filter(t => t.type === "expense");
  const grouped = expenses.reduce((acc, transaction) => {

    const month = new Date(transaction.date).toLocaleString("default", {
      month: "short",
      year:"numeric"
    })
    if (!acc[month]) {
      acc[month] = 0
    }

    acc[month] += Number(transaction.amount);
    return acc;

  }, {})
  return Object.entries(grouped).map(([month, expense]) => (
    {
      month,
      expense
    }
  ))
}

export function getMonthlySaving(transaction){
  const monthlyIncomeExpense = getMonthlyIncomeExpense(transaction);

  return monthlyIncomeExpense.map(({month,income,expense})=>{
      return {
        month,
        saving: income - expense
      }
  },{})
}

