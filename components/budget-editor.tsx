"use client";

import { useTr } from "@/components/lang-provider";
import { useState, useTransition } from "react";
import { saveBudget } from "@/app/actions";
import { LeaveGuard } from "@/components/leave-guard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MoneyInput } from "@/components/money-input";
import { ExpenseList } from "@/components/expense-list";
import { Budget, remaining, rupiah, total } from "@/lib/budget";

export function BudgetEditor({
  month,
  initial,
  isNew,
}: {
  month: string;
  initial: Budget;
  isNew: boolean;
}) {
  const tr = useTr();
  const [budget, setBudget] = useState<Budget>(initial);
  const [status, setStatus] = useState("");
  const [saved, setSaved] = useState(() =>
    isNew ? "" : JSON.stringify(initial),
  );
  const [pending, startTransition] = useTransition();

  const save = () =>
    startTransition(async () => {
      try {
        const message = await saveBudget({ ...budget, month });
        setStatus(message);
        if (message === "Tersimpan.") setSaved(JSON.stringify(budget));
      } catch {
        setStatus("Gagal menyimpan. Coba lagi.");
      }
    });

  const left = remaining(budget);
  const set = (patch: Partial<Budget>) => {
    setStatus("");
    setBudget((b) => ({ ...b, ...patch }));
  };

  const dirty = JSON.stringify(budget) !== saved;
  const lines = [
    [tr("Pemasukan"), total(budget.incomes)],
    [tr("Pengeluaran"), total(budget.expenses)],
    [tr("Tabungan"), budget.savings],
    [tr("Tabungan target"), budget.wedding],
  ] as const;

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <LeaveGuard when={JSON.stringify(budget) !== (saved || JSON.stringify(initial))} />
      <div className="space-y-4">
        <ExpenseList
          title={tr("Pemasukan")}
          addLabel={tr("Tambah pemasukan")}
          items={budget.incomes}
          onChange={(incomes) => set({ incomes })}
        />
        <ExpenseList
          title={tr("Pengeluaran")}
          addLabel={tr("Tambah biaya")}
          items={budget.expenses}
          onChange={(expenses) => set({ expenses })}
        />
        <Card className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">{tr("Tabungan")}</h2>
          <MoneyInput
            label={tr("Tabungan")}
            className="w-48"
            value={budget.savings}
            onChange={(savings) => set({ savings })}
          />
        </Card>
        <Card className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">{tr("Tabungan target")}</h2>
          <MoneyInput
            label={tr("Tabungan target")}
            className="w-48"
            value={budget.wedding}
            onChange={(wedding) => set({ wedding })}
          />
        </Card>
      </div>
      <Card className="sticky bottom-2 space-y-3 shadow-lg lg:bottom-auto lg:top-4">
        <dl className="hidden space-y-2 text-sm lg:block">
          {lines.map(([name, value]) => (
            <div key={name} className="flex justify-between gap-2">
              <dt>{name}</dt>
              <dd className="tabular-nums">{rupiah(value)}</dd>
            </div>
          ))}
        </dl>
        <div className="border-border lg:border-t lg:pt-3" aria-live="polite">
          <p className="text-sm">{tr("Sisa uang")}</p>
          <p
            className={
              left < 0
                ? "text-3xl font-extrabold text-destructive"
                : "text-3xl font-extrabold text-primary"
            }
          >
            {rupiah(left)}
          </p>
        </div>
        <Button className="w-full" onClick={save} disabled={pending || !dirty}>
          {pending ? tr("Menyimpan...") : dirty ? tr("Simpan") : tr("Tersimpan ✓")}
        </Button>
        <p role="status" className="text-center text-xs text-muted-foreground">
          {tr(status) || (dirty ? tr("Ada perubahan belum disimpan") : "")}
        </p>
      </Card>
    </div>
  );
}
