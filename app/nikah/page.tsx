import { Shell } from "@/components/shell";
import { WeddingEditor } from "@/components/wedding-editor";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";
import { defaultWedding, type Wedding } from "@/lib/wedding";

export default async function Page() {
  const userId = await requireUserId();
  const now = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Makassar" }).slice(0, 7);
  const [row, sum] = await Promise.all([
    db.wedding.findUnique({ where: { userId }, include: { items: true, deposits: true } }),
    // bulan yang belum berjalan tidak dihitung sebagai terkumpul
    db.budget.aggregate({ where: { userId, month: { lte: now } }, _sum: { wedding: true } }),
  ]);
  const wedding: Wedding = row
    ? {
        date: row.date,
        target: row.target,
        reserve: row.reserve,
        items: row.items.map(({ id, name, qty, price, paid }) => ({ id, name, qty, price, paid })),
        deposits: row.deposits.map(({ id, name, amount }) => ({ id, name, amount })),
      }
    : defaultWedding;
  return (
    <Shell active="/nikah" month={now}>
      <WeddingEditor initial={wedding} isNew={!row} fromBudget={sum._sum.wedding ?? 0} now={now} />
    </Shell>
  );
}
