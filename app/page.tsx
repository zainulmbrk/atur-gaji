import { BarList } from "@/components/bar-list";
import { Shell } from "@/components/shell";
import { StatCard } from "@/components/stat-card";
import { remaining, rupiah, total } from "@/lib/budget";
import { getText } from "@/lib/i18n";
import { translate } from "@/lib/phrases";
import { loadMonth, type Search } from "@/lib/data";

export default async function Page({ searchParams }: { searchParams: Search }) {
  const { month, budget } = await loadMonth(searchParams);
  const { lang } = await getText();
  const tr = (s: string) => translate(lang, s);
  const income = total(budget.incomes);
  const spent = total(budget.expenses);
  const left = remaining(budget);
  const percent = (n: number) =>
    income
      ? `${Math.round((n / income) * 100)}% ${tr("dari pemasukan")}`
      : tr("Isi di menu Anggaran");
  const bars = (items: typeof budget.expenses) =>
    items
      .filter((e) => e.amount > 0)
      .sort((a, b) => b.amount - a.amount)
      .map((e) => ({
        key: e.id,
        label: e.name || tr("Tanpa nama"),
        value: e.amount,
      }));

  return (
    <Shell active="/" month={month}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          highlight
          label={tr("Sisa uang")}
          value={left}
          note={
            left < 0
              ? tr("Melebihi pemasukan")
              : `±${rupiah(Math.floor(left / 30))} ${tr("per hari")}`
          }
        />
        <StatCard
          label={tr("Total pemasukan")}
          value={income}
          note={`${bars(budget.incomes).length} ${tr("sumber")}`}
        />
        <StatCard label={tr("Pengeluaran")} value={spent} note={percent(spent)} />
        <StatCard
          label={tr("Tabungan")}
          value={budget.savings}
          note={percent(budget.savings)}
        />
        <StatCard
          label={tr("Tabungan target")}
          value={budget.wedding}
          note={percent(budget.wedding)}
        />
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <BarList
          title={tr("Sumber pemasukan")}
          rows={bars(budget.incomes)}
          total={income}
        />
        <BarList
          title={tr("Pengeluaran terbesar")}
          rows={bars(budget.expenses)}
          total={income}
        />
      </div>
    </Shell>
  );
}
