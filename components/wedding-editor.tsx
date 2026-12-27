"use client";

import { useState, useTransition } from "react";
import { saveWedding } from "@/app/actions";
import { ExpenseList } from "@/components/expense-list";
import { MoneyInput } from "@/components/money-input";
import { LeaveGuard } from "@/components/leave-guard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { rupiah } from "@/lib/budget";
import { summarize, type Wedding, type WeddingItem } from "@/lib/wedding";

type Props = { initial: Wedding; isNew: boolean; fromBudget: number; now: string };

export function WeddingEditor({ initial, isNew, fromBudget, now }: Props) {
  const [plan, setPlan] = useState(initial);
  const [saved, setSaved] = useState(() => (isNew ? "" : JSON.stringify(initial)));
  const [status, setStatus] = useState("");
  const [pending, startTransition] = useTransition();
  const s = summarize(plan, fromBudget, now);
  const dirty = JSON.stringify(plan) !== saved;
  const progress = s.target ? Math.min(100, (s.collected / s.target) * 100) : 0;

  const set = (patch: Partial<Wedding>) => {
    setStatus("");
    setPlan((p) => ({ ...p, ...patch }));
  };
  const setItem = (id: string, patch: Partial<WeddingItem>) =>
    set({ items: plan.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) });
  const save = () =>
    startTransition(async () => {
      try {
        const message = await saveWedding(plan);
        setStatus(message);
        if (message === "Tersimpan.") setSaved(JSON.stringify(plan));
      } catch {
        setStatus("Gagal menyimpan. Coba lagi.");
      }
    });

  return (
    <div className="space-y-4">
      <LeaveGuard when={JSON.stringify(plan) !== (saved || JSON.stringify(initial))} />
      <Card className="space-y-2">
        <p className="text-sm">Terkumpul</p>
        <p className="text-3xl font-extrabold tabular-nums text-primary">
          {rupiah(s.collected)} <span className="text-base font-semibold text-muted-foreground">dari {rupiah(s.target)}</span>
        </p>
        <div role="progressbar" aria-label="Progres tabungan nikah" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}
          className="h-3 rounded-full bg-background">
          <div className="h-3 rounded-full bg-primary" style={{ width: `${progress}%` }} />
        </div>
        <p className="text-sm">Perlu menabung {rupiah(s.monthly)} per bulan selama {s.months} bulan.</p>
        {s.over > 0 && <p className="text-sm font-semibold text-destructive">Proyeksi biaya melebihi budget {rupiah(s.over)}.</p>}
      </Card>

      <Card className="grid gap-3 text-sm sm:grid-cols-3">
        <label className="space-y-1">
          <span>Bulan pernikahan</span>
          <Input type="month" value={plan.date} onChange={(e) => set({ date: e.target.value })} />
        </label>
        <div className="space-y-1">
          <span>Budget disiapkan</span>
          <MoneyInput label="Budget disiapkan" value={plan.target} onChange={(target) => set({ target })} />
        </div>
        <label className="space-y-1">
          <span>Cadangan tak terduga (%)</span>
          <Input inputMode="numeric" value={plan.reserve}
            onChange={(e) => set({ reserve: Math.min(100, Number(e.target.value.replace(/\D/g, ""))) })} />
        </label>
      </Card>

      <Card className="space-y-3">
        <div className="flex flex-wrap justify-between gap-2">
          <h2 className="font-bold">Rincian biaya</h2>
          <span className="text-sm">Proyeksi {rupiah(s.cost)}, sudah dibayar {rupiah(s.paid)}</span>
        </div>
        {plan.items.map((i) => (
          <div key={i.id} className="grid grid-cols-2 items-end gap-2 border-t border-border pt-3 text-xs lg:grid-cols-[2fr_5rem_1fr_1fr_1fr_2.25rem]">
            <label className="col-span-2 space-y-1 lg:col-span-1">
              <span>Item</span>
              <Input value={i.name} onChange={(e) => setItem(i.id, { name: e.target.value })} />
            </label>
            <label className="space-y-1">
              <span>Jumlah</span>
              <Input inputMode="numeric" value={i.qty || ""}
                onChange={(e) => setItem(i.id, { qty: Math.min(100_000, Number(e.target.value.replace(/\D/g, ""))) })} />
            </label>
            <div className="space-y-1">
              <span>Harga satuan</span>
              <MoneyInput label={`Harga ${i.name}`} value={i.price} onChange={(price) => setItem(i.id, { price })} />
            </div>
            <div className="space-y-1">
              <span>Sudah dibayar</span>
              <MoneyInput label={`Dibayar ${i.name}`} value={i.paid} onChange={(paid) => setItem(i.id, { paid })} />
            </div>
            <p className="self-center tabular-nums">Total<br /><b className="text-sm">{rupiah(i.qty * i.price)}</b></p>
            <button type="button" aria-label={`Hapus ${i.name}`} title="Hapus" onClick={() => set({ items: plan.items.filter((x) => x.id !== i.id) })}
              className="size-9 justify-self-end rounded-md text-xl text-muted-foreground hover:bg-background hover:text-destructive">×</button>
          </div>
        ))}
        <button type="button" onClick={() => set({ items: [...plan.items, { id: crypto.randomUUID(), name: "", qty: 1, price: 0, paid: 0 }] })}
          className="h-10 w-full rounded-md border border-dashed border-border text-sm font-semibold text-primary hover:bg-background">+ Tambah item</button>
      </Card>

      <p className="text-sm text-muted-foreground">
        Dari menu Anggaran sudah terkumpul {rupiah(fromBudget)}. Di bawah ini cukup isi tabungan lama, setoran pasangan, atau bantuan keluarga.
      </p>
      <ExpenseList title="Sumber lain" addLabel="Tambah setoran" items={plan.deposits} onChange={(deposits) => set({ deposits })} />

      <Card className="sticky bottom-2 flex flex-wrap items-center justify-between gap-2 shadow-lg">
        <p role="status" className="text-sm text-muted-foreground">{status || (dirty ? "Ada perubahan belum disimpan" : "")}</p>
        <Button onClick={save} disabled={pending || !dirty}>{pending ? "Menyimpan..." : dirty ? "Simpan" : "Tersimpan ✓"}</Button>
      </Card>
    </div>
  );
}
