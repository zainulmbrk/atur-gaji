import Link from "next/link";
import { logout } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { monthLabel } from "@/lib/data";
import { cn } from "@/lib/utils";

// [href, label, path ikon]
const menu = [
  ["/", "Ringkasan", "M3 11l9-8 9 8M5 10v10h14V10"],
  ["/anggaran", "Anggaran", "M3 6h18v13H3zM3 10h18M7 15h4"],
  ["/transaksi", "Transaksi", "M7 4v16l-4-4M17 20V4l4 4"],
  ["/riwayat", "Riwayat", "M12 7v5l3 3M3 12a9 9 0 1 0 9-9 9 9 0 0 0-9 9"],
  [
    "/nikah",
    "Nikah",
    "M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z",
  ],
  [
    "/profil",
    "Profil",
    "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  ],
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
  const showMonth = active !== "/nikah" && active !== "/profil";

  return (
    <div className="min-h-screen md:grid md:grid-cols-[14rem_1fr]">
      {/* Bar atas, hanya di HP */}
      <div className="flex items-center justify-between bg-foreground px-4 py-3 text-primary-foreground md:hidden">
        <p className="text-lg font-extrabold">Atur Gaji</p>
        <form action={logout}>
          <Button type="submit" className="h-9 px-3">
            Keluar
          </Button>
        </form>
      </div>

      {/* Sidebar, hanya di layar lebar */}
      <aside className="hidden bg-foreground text-primary-foreground md:block">
        <div className="sticky top-0 flex h-screen flex-col gap-2 p-4">
          <p className="mb-6 text-lg font-extrabold">Atur Gaji</p>
          <nav className="flex flex-1 flex-col gap-1 text-sm">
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

      {/* pb-24 supaya isi tidak tertutup menu bawah */}
      <main className="min-w-0 space-y-4 p-4 pb-24 md:p-8">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl font-extrabold md:text-2xl">
            {active === "/nikah"
              ? "Rencana nikah"
              : active === "/profil"
                ? "Profil"
                : `${title} · ${monthLabel(month)}`}
          </h1>
          {showMonth && (
            <form action={active} className="flex gap-2">
              <Input
                key={month}
                type="month"
                name="month"
                aria-label="Bulan"
                defaultValue={month}
                className="flex-1 sm:w-56 sm:flex-none"
                required
              />
              <Button type="submit">Buka</Button>
            </form>
          )}
        </header>
        {children}
      </main>

      {/* Menu bawah, hanya di HP */}
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
        {menu.map(([href, name, icon]) => (
          <Link
            key={href}
            href={`${href}?month=${month}`}
            aria-current={href === active ? "page" : undefined}
            className={cn(
              "flex min-w-0 flex-col items-center gap-1 py-2 text-[10px]",
              href === active
                ? "font-bold text-primary"
                : "text-muted-foreground",
            )}
          >
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              <path d={icon} />
            </svg>
            {name}
          </Link>
        ))}
      </nav>
    </div>
  );
}
