export type WeddingItem = { id: string; name: string; qty: number; price: number; paid: number };
export type Deposit = { id: string; name: string; amount: number };
export type Wedding = { date: string; target: number; reserve: number; items: WeddingItem[]; deposits: Deposit[] };

// isi awal mengikuti BUDGET_WEDDING_PLAN.xlsx
export const defaultWedding: Wedding = {
  date: "2030-01",
  target: 105_500_000,
  reserve: 10,
  deposits: [],
  items: (
    [
      ["Mahar: emas 10 gram", 1, 25_000_000],
      ["Mahar: alat salat", 1, 500_000],
      ["Seserahan", 1, 5_000_000],
      ["Busana pengantin", 1, 1_000_000],
      ["Dokumentasi", 1, 1_000_000],
      ["Souvenir", 1, 1_000_000],
      ["Home band", 1, 1_000_000],
      ["Sewa mobil", 2, 1_000_000],
      ["Asrama Haji & dekorasi", 1, 10_000_000],
      ["Katering (Henny), per pax", 1000, 50_000],
    ] as const
  ).map(([name, qty, price]) => ({ id: name, name, qty, price, paid: 0 })),
};

export function summarize(w: Wedding, fromBudget: number, now: string) {
  const subtotal = w.items.reduce((n, i) => n + i.qty * i.price, 0);
  const cost = subtotal + Math.round((subtotal * w.reserve) / 100);
  const paid = w.items.reduce((n, i) => n + i.paid, 0);
  const collected = fromBudget + w.deposits.reduce((n, d) => n + d.amount, 0);
  const target = w.target || cost;
  const [y, m] = w.date.split("-").map(Number);
  const [ny, nm] = now.split("-").map(Number);
  // bulan tersisa termasuk bulan ini, tidak termasuk bulan pernikahan
  const months = Math.max(1, (y - ny) * 12 + (m - nm) || 1);
  const monthly = Math.ceil(Math.max(0, target - collected) / months);
  return { cost, paid, collected, target, months, monthly, over: cost - target };
}
