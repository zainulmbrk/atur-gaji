"use client";

import { useState, useTransition } from "react";
import { addTransaction } from "@/app/transaksi/actions";
import { MoneyInput } from "@/components/money-input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function TransactionForm({ categories, defaultDate }: { categories: string[]; defaultDate: string }) {
  const [date, setDate] = useState(defaultDate);
  const [category, setCategory] = useState(categories[0] ?? "Lainnya");
  const [note, setNote] = useState("");
  const [amount, setAmount] = useState(0);
  const [status, setStatus] = useState("");
  const [pending, start] = useTransition();

  const save = () =>
    start(async () => {
      try {
        const message = await addTransaction({ date, category, note, amount });
        setStatus(message);
        if (message === "Tersimpan.") { setAmount(0); setNote(""); }
      } catch { setStatus("Gagal menyimpan. Coba lagi."); }
    });

  return (
    <Card className="grid gap-2 sm:grid-cols-2">
      <Input type="date" aria-label="Tanggal" value={date} onChange={(e) => setDate(e.target.value)} />
      <select aria-label="Pos" value={category} onChange={(e) => setCategory(e.target.value)}
        className="h-10 rounded-md border border-border bg-card px-3 text-sm">
        {[...new Set([...categories, "Lainnya"])].map((c) => <option key={c}>{c}</option>)}
      </select>
      <MoneyInput label="Jumlah" value={amount} onChange={setAmount} />
      <Input aria-label="Catatan" placeholder="Catatan (opsional)" maxLength={100} value={note} onChange={(e) => setNote(e.target.value)} />
      <Button className="sm:col-span-2" onClick={save} disabled={pending || !amount}>Catat pengeluaran</Button>
      <p role="status" className="text-xs text-muted-foreground">{status}</p>
    </Card>
  );
}
