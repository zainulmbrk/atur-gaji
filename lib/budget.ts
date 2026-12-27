export type Expense = { id: string; name: string; amount: number };
export type Budget = { incomes: Expense[]; savings: number; wedding: number; expenses: Expense[] };

export const emptyBudget: Budget = {
  incomes: ["Gaji pokok", "Tunjangan", "Uang makan"].map((name) => ({ id: name, name, amount: 0 })),
  savings: 0,
  wedding: 0,
  expenses: ["Kos", "Listrik", "Makan", "Transportasi"].map((name) => ({ id: name, name, amount: 0 })),
};

export const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export const total = (items: Expense[]) => items.reduce((sum, e) => sum + e.amount, 0);

export const remaining = (b: Budget) => total(b.incomes) - b.savings - b.wedding - total(b.expenses);
