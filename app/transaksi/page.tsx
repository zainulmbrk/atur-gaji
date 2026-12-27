import { DeleteTransaction } from "@/components/delete-transaction";
import { Realisasi } from "@/components/realisasi";
import { Shell } from "@/components/shell";
import { TransactionForm } from "@/components/transaction-form";
import { Card } from "@/components/ui/card";
import { requireUserId } from "@/lib/auth";
import { rupiah } from "@/lib/budget";
import { loadMonth, type Search } from "@/lib/data";
import { db } from "@/lib/db";

export default async function Page({ searchParams }: { searchParams: Search }) {
  const userId = await requireUserId();
  const { month, budget } = await loadMonth(searchParams);
  const items = await db.transaction.findMany({ where: { userId, date: { startsWith: month } }, orderBy: { date: "desc" } });
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Makassar" });
  const categories = budget.expenses.map((e) => e.name).filter(Boolean);

  return (
    <Shell active="/transaksi" month={month}>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <TransactionForm key={month} categories={categories} defaultDate={today.startsWith(month) ? today : `${month}-01`} />
        <Realisasi budget={budget} items={items} />
      </div>
      <Card>
        {items.length === 0 && <p className="text-sm">Belum ada transaksi bulan ini.</p>}
        {items.map((t) => (
          <div key={t.id} className="flex items-center justify-between gap-2 border-b border-border py-1 text-sm last:border-0">
            <span>{t.date.slice(8)} · {t.category}{t.note && ` · ${t.note}`}</span>
            <span className="flex items-center gap-2 tabular-nums">{rupiah(t.amount)}
              <DeleteTransaction id={t.id} label={`${t.category} ${rupiah(t.amount)}`} />
            </span>
          </div>
        ))}
      </Card>
    </Shell>
  );
}
