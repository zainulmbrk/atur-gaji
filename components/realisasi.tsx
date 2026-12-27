import { Card } from "@/components/ui/card";
import { type Budget, rupiah, total } from "@/lib/budget";

export function Realisasi({ budget, items }: { budget: Budget; items: { category: string; amount: number }[] }) {
  const names = [...new Set([...budget.expenses.map((e) => e.name).filter(Boolean), ...items.map((t) => t.category)])];
  const spent = items.reduce((n, t) => n + t.amount, 0);
  return (
    <Card className="space-y-3">
      <h2 className="font-bold">Anggaran dan realisasi</h2>
      <p className="text-sm">Uang tersisa saat ini: <b>{rupiah(total(budget.incomes) - budget.savings - budget.wedding - spent)}</b></p>
      {names.map((name) => {
        const plan = total(budget.expenses.filter((e) => e.name === name));
        const used = total(items.filter((t) => t.category === name).map((t) => ({ id: "", name, amount: t.amount })));
        const over = used > plan;
        return (
          <div key={name}>
            <div className="flex justify-between gap-2 text-sm">
              <span>{name}{over && " (lewat anggaran)"}</span>
              <span className="tabular-nums">{rupiah(used)} / {rupiah(plan)}</span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-background">
              <div className={over ? "h-2 rounded-full bg-destructive" : "h-2 rounded-full bg-primary"}
                style={{ width: `${plan ? Math.min(100, (used / plan) * 100) : used ? 100 : 0}%` }} />
            </div>
          </div>
        );
      })}
    </Card>
  );
}
