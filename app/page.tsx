import { BarList } from "@/components/bar-list";
import { Shell } from "@/components/shell";
import { StatCard } from "@/components/stat-card";
import { remaining, rupiah, total } from "@/lib/budget";
import { loadMonth, type Search } from "@/lib/data";

export default async function Page({ searchParams }: { searchParams: Search }) {
  const { month, budget } = await loadMonth(searchParams);
  const income = total(budget.incomes);
  const spent = total(budget.expenses);
  const left = remaining(budget);
  const percent = (n: number) =>
    income
      ? `${Math.round((n / income) * 100)}% dari pemasukan`
      : "Isi di menu Anggaran";
  const bars = (items: typeof budget.expenses) =>
    items
      .filter((e) => e.amount > 0)
      .sort((a, b) => b.amount - a.amount)
      .map((e) => ({
        key: e.id,
        label: e.name || "Tanpa nama",
        value: e.amount,
      }));

  return (
    <Shell active="/" month={month}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          highlight
          label="Sisa uang"
          value={left}
          note={
            left < 0
              ? "Melebihi pemasukan"
              : `±${rupiah(Math.floor(left / 30))} per hari`
          }
        />
        <StatCard
          label="Total pemasukan"
          value={income}
          note={`${bars(budget.incomes).length} sumber`}
        />
        <StatCard label="Pengeluaran" value={spent} note={percent(spent)} />
        <StatCard
          label="Tabungan"
          value={budget.savings}
          note={percent(budget.savings)}
        />
        <StatCard
          label="Tabungan nikah"
          value={budget.wedding}
          note={percent(budget.wedding)}
        />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <BarList
          title="Sumber pemasukan"
          rows={bars(budget.incomes)}
          total={income}
        />
        <BarList
          title="Pengeluaran terbesar"
          rows={bars(budget.expenses)}
          total={income}
        />
      </div>
    </Shell>
  );
}
