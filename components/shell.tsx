import Link from "next/link";
import { logout } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { monthLabel } from "@/lib/data";
import { cn } from "@/lib/utils";

const menu = [
  ["/", "Ringkasan"],
  ["/anggaran", "Anggaran"],
  ["/transaksi", "Transaksi"],
  ["/riwayat", "Riwayat"],
  ["/nikah", "Nikah"],
  ["/profil", "Profil"],
];

export function Shell({
  active,
  month,
  children,
}: {
  active: string;
  month: string;
  children: React.ReactNode;
}) {
  const title = menu.find(([href]) => href === active)?.[1];
  return (
    <div className="min-h-screen md:grid md:grid-cols-[14rem_1fr] md:grid-rows-1">
      <aside className="bg-foreground text-primary-foreground">
        <div className="flex items-center gap-2 overflow-x-auto p-4 md:sticky md:top-0 md:h-screen md:flex-col md:items-stretch">
          <p className="mr-4 text-lg font-extrabold md:mb-6">Atur Gaji</p>
          <nav className="flex flex-1 gap-1 text-sm md:flex-col">
            {menu.map(([href, name]) => (
              <Link
                key={href}
                href={`${href}?month=${month}`}
                aria-current={href === active ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-2 hover:bg-primary",
                  href === active && "bg-primary font-bold",
                )}
              >
                {name}
              </Link>
            ))}
          </nav>
          <form action={logout}>
            <Button type="submit" className="w-full">
              Keluar
            </Button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 space-y-4 p-4 md:p-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-extrabold">
            {active === "/nikah"
              ? "Rencana nikah"
              : active === "/profil"
                ? "Profil"
                : `${title} · ${monthLabel(month)}`}
          </h1>
          {active !== "/nikah" && active !== "/profil" && (
            <form action={active} className="flex gap-2">
              <Input
                key={month}
                type="month"
                name="month"
                aria-label="Bulan"
                defaultValue={month}
                required
              />
              <Button type="submit">Buka</Button>
            </form>
          )}
        </header>
        {children}
      </main>
    </div>
  );
}
