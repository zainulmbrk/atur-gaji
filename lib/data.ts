import "server-only";
import { requireUserId } from "@/lib/auth";
import { type Budget, emptyBudget } from "@/lib/budget";
import { db } from "@/lib/db";

export const monthLabel = (m: string) =>
  new Date(`${m}-01T00:00:00Z`).toLocaleDateString("id-ID", { month: "long", year: "numeric", timeZone: "UTC" });

export type Search = Promise<{ month?: string }>;

export async function loadMonth(searchParams: Search) {
  const userId = await requireUserId();
  const now = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Makassar" }).slice(0, 7);
  const param = (await searchParams).month ?? "";
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(param) ? param : now;
  // bulan baru menyalin anggaran terakhir sebelumnya
  const history = await db.budget.findMany({
    where: { userId, month: { lte: month } },
    orderBy: { month: "desc" },
    take: 12,
    include: { expenses: { orderBy: { position: "asc" } }, incomes: { orderBy: { position: "asc" } } },
  });
  const rows = history.map((b) => ({
    month: b.month,
    savings: b.savings,
    wedding: b.wedding,
    expenses: b.expenses.map(({ id, name, amount }) => ({ id, name, amount })),
    incomes: b.incomes.length || !b.salary
      ? b.incomes.map(({ id, name, amount }) => ({ id, name, amount }))
      : [{ id: "gaji", name: "Gaji", amount: b.salary }],
  }));
  const budget: Budget = rows[0] ?? emptyBudget;
  return { month, budget, rows };
}
