"use client";

import { useTr } from "@/components/lang-provider";
import { Card } from "@/components/ui/card";
import { rupiah } from "@/lib/budget";

type Props = { title: string; rows: { key: string; label: string; value: number }[]; total?: number };

export function BarList({ title, rows, total }: Props) {
  const tr = useTr();
  const max = total || Math.max(1, ...rows.map((r) => r.value));
  return (
    <Card className="space-y-3">
      <h2 className="font-bold">{title}</h2>
      {rows.length === 0 && <p className="text-sm text-muted-foreground">{tr("Belum ada data. Isi angkanya lalu simpan.")}</p>}
      {rows.map((r) => (
        <div key={r.key}>
          <div className="flex justify-between gap-2 text-sm">
            <span>{r.label}</span>
            <span className="tabular-nums">{rupiah(r.value)}{total ? ` (${Math.round((r.value / max) * 100)}%)` : ""}</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-background">
            <div className="h-2 rounded-full bg-primary" style={{ width: `${Math.min(100, (r.value / max) * 100)}%` }} />
          </div>
        </div>
      ))}
    </Card>
  );
}
