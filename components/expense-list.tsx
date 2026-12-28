"use client";

import { useTr } from "@/components/lang-provider";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { MoneyInput } from "@/components/money-input";
import { type Expense, rupiah, total } from "@/lib/budget";

type Props = { title: string; addLabel: string; items: Expense[]; onChange: (items: Expense[]) => void };

export function ExpenseList({ title, addLabel, items, onChange }: Props) {
  const tr = useTr();
  const dialog = useRef<HTMLDialogElement>(null);
  const [target, setTarget] = useState<Expense | null>(null);

  useEffect(() => {
    if (target) dialog.current?.showModal();
  }, [target]);

  const update = (id: string, patch: Partial<Expense>) =>
    onChange(items.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  const remove = (id: string) => onChange(items.filter((e) => e.id !== id));
  const close = () => dialog.current?.close();

  return (
    <Card className="space-y-2">
      <div className="flex items-center justify-between pb-1">
        <h2 className="font-bold">{title}</h2>
        <span className="font-bold tabular-nums">{rupiah(total(items))}</span>
      </div>
      {items.map((e) => (
        <div key={e.id} className="flex items-center gap-2">
          <Input aria-label={tr("Nama")} placeholder={tr("Nama")} className="flex-1" value={e.name} onChange={(ev) => update(e.id, { name: ev.target.value })} />
          <MoneyInput label={`${tr("Jumlah")} ${e.name}`} className="w-40 shrink-0" value={e.amount} onChange={(amount) => update(e.id, { amount })} />
          <button type="button" aria-label={`${tr("Hapus")} ${e.name}`} title={tr("Hapus")} onClick={() => (e.name || e.amount ? setTarget(e) : remove(e.id))}
            className="size-9 shrink-0 rounded-md text-xl text-muted-foreground hover:bg-background hover:text-destructive">×</button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, { id: crypto.randomUUID(), name: "", amount: 0 }])}
        className="h-10 w-full rounded-md border border-dashed border-border text-sm font-semibold text-primary hover:bg-background">+ {addLabel}</button>

      <dialog ref={dialog} onClose={() => setTarget(null)} aria-label={tr("Konfirmasi hapus")}
        className="m-auto w-[min(22rem,calc(100%-2rem))] rounded-xl border border-border bg-card p-5 text-foreground shadow-xl backdrop:bg-black/40">
        <h2 className="font-bold">{tr("Hapus")} “{target?.name || tr("Tanpa nama")}”?</h2>
        <p className="mt-2 text-sm text-muted-foreground">{rupiah(target?.amount ?? 0)} {tr("akan dihapus dari")} {title.toLowerCase()}.</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => { if (target) remove(target.id); close(); }}>{tr("Hapus")}</Button>
          <Button autoFocus onClick={close}>{tr("Batal")}</Button>
        </div>
      </dialog>
    </Card>
  );
}
