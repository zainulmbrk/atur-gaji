import Link from "next/link";
import { Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireUserId } from "@/lib/auth";
import { rupiah } from "@/lib/budget";
import { db } from "@/lib/db";
import { getText } from "@/lib/i18n";
import { translate } from "@/lib/phrases";
import { addDeposit, addGoal, deleteGoal, deleteWedding } from "./actions";

function Progress({ saved, amount }: { saved: number; amount: number }) {
  const percent = amount ? Math.min(100, Math.floor((saved / amount) * 100)) : 0;
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap justify-between gap-x-3 text-sm tabular-nums">
        <span><b>{rupiah(saved)}</b> <span className="text-muted-foreground">/ {rupiah(amount)}</span></span>
        <span className="font-semibold">{percent}%</span>
      </div>
      <div className="h-2 rounded-full bg-background">
        <div className="h-2 rounded-full bg-primary" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export default async function Page() {
  const userId = await requireUserId();
  const { lang, t } = await getText();
  const tr = (text: string) => translate(lang, text);
  const month = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Makassar" }).slice(0, 7);
  const label = (m: string) =>
    new Date(`${m}-01T00:00:00Z`).toLocaleDateString(t.locale, { month: "long", year: "numeric", timeZone: "UTC" });
  const index = (m: string) => Number(m.slice(0, 4)) * 12 + Number(m.slice(5));

  const [goals, wedding, fromBudget] = await Promise.all([
    db.goal.findMany({ where: { userId }, orderBy: { deadline: "asc" } }),
    db.wedding.findUnique({ where: { userId }, include: { deposits: true } }),
    db.budget.aggregate({ where: { userId }, _sum: { wedding: true } }),
  ]);
  const collected = (fromBudget._sum.wedding ?? 0) + (wedding?.deposits.reduce((n, d) => n + d.amount, 0) ?? 0);

  return (
    <Shell active="/target" month={month}>
      <div className="mx-auto w-full max-w-4xl space-y-4">
        <Card className="p-0">
          <details open={!goals.length && !wedding}>
            <summary className="cursor-pointer p-4 font-bold text-primary sm:px-6">+ {tr("Tambah impian")}</summary>
            <form action={addGoal} className="grid items-end gap-3 border-t border-border p-4 sm:grid-cols-3 sm:px-6">
              <label className="text-sm font-semibold">{tr("Nama impian")}
                <Input name="name" placeholder={tr("Motor, umrah, rumah")} maxLength={60} required />
              </label>
              <label className="text-sm font-semibold">{tr("Nominal (Rp)")}
                <Input name="amount" type="number" inputMode="numeric" min={1} max={2000000000} required />
              </label>
              <label className="text-sm font-semibold">{tr("Tenggat")}
                <Input name="deadline" type="month" min={month} required />
              </label>
              <Button type="submit" className="sm:col-start-3">{tr("Simpan")}</Button>
            </form>
          </details>
        </Card>

        {goals.length === 0 && !wedding ? (
          <p className="text-center text-sm text-muted-foreground">{tr("Belum ada impian")}</p>
        ) : (
          <Card className="divide-y divide-border p-0">
            {wedding && (
              <section className="space-y-3 p-4 sm:p-6">
                <div className="flex justify-between gap-3">
                  <h2 className="font-bold">{tr("Nikah")}</h2>
                  <span className="text-sm text-muted-foreground">{label(wedding.date)}</span>
                </div>
                <Progress saved={collected} amount={wedding.target} />
                <Link href="/nikah" className="inline-block text-sm font-semibold text-primary underline">{tr("Lihat rincian dan setor")}</Link>
                <details className="text-sm">
                  <summary className="w-fit cursor-pointer text-muted-foreground">{tr("Hapus impian")}</summary>
                  <form action={deleteWedding}>
                    <Button type="submit" variant="ghost">{tr("Ya, hapus")} {tr("Nikah")}</Button>
                  </form>
                </details>
              </section>
            )}
            {goals.map((g) => {
              const left = g.amount - g.saved;
              const months = index(g.deadline) - index(month) + 1;
              return (
                <section key={g.id} className="space-y-3 p-4 sm:p-6">
                  <div className="flex justify-between gap-3">
                    <h2 className="min-w-0 break-words font-bold">{g.name}</h2>
                    <span className="shrink-0 text-sm text-muted-foreground">{label(g.deadline)}</span>
                  </div>
                  <Progress saved={g.saved} amount={g.amount} />
                  <p className="text-sm">
                    {left <= 0 ? tr("Tercapai")
                      : months < 1 ? `${tr("Lewat tenggat, kurang")} ${rupiah(left)}`
                      : `${rupiah(Math.ceil(left / months))} ${tr("per bulan")}`}
                  </p>
                  {left > 0 && (
                    <form action={addDeposit.bind(null, g.id)} className="flex gap-2 sm:max-w-sm">
                      <Input name="value" type="number" inputMode="numeric" min={1} placeholder={tr("Jumlah setoran")} aria-label={tr("Jumlah setoran")} className="min-w-0 flex-1" required />
                      <Button type="submit">{tr("Setor")}</Button>
                    </form>
                  )}
                  <details className="text-sm">
                    <summary className="w-fit cursor-pointer text-muted-foreground">{tr("Hapus impian")}</summary>
                    <form action={deleteGoal.bind(null, g.id)}>
                      <Button type="submit" variant="ghost">{tr("Ya, hapus")} {g.name}</Button>
                    </form>
                  </details>
                </section>
              );
            })}
          </Card>
        )}
      </div>
    </Shell>
  );
}
