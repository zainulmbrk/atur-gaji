import { logout } from "@/app/actions";
import { setLanguage } from "@/app/bahasa";
import { PasswordForm } from "@/components/password-form";
import { Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";
import { getText } from "@/lib/i18n";
import { translate } from "@/lib/phrases";

export default async function Page() {
  const userId = await requireUserId();
  const [user, months, transactions] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { email: true } }),
    db.budget.count({ where: { userId } }),
    db.transaction.count({ where: { userId } }),
  ]);
  const email = user?.email ?? "";
  const month = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Makassar" }).slice(0, 7);

  const { lang, t } = await getText();
  const tr = (text: string) => translate(lang, text);

  return (
    <Shell active="/profil" month={month}>
      <Card className="mx-auto w-full max-w-4xl divide-y divide-border overflow-hidden p-0">
        <div className="flex items-center gap-4 p-4 sm:p-6">
          <div aria-hidden className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-lg font-bold uppercase text-primary-foreground sm:size-14">
            {email.charAt(0)}
          </div>
          <p className="min-w-0 break-all font-bold">{email}</p>
        </div>
        <dl className="grid grid-cols-2 divide-x divide-border">
          {([["Bulan dianggarkan", months], ["Transaksi dicatat", transactions]] as const).map(([label, value]) => (
            <div key={label} className="p-4 sm:px-6">
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">{tr(label)}</dt>
              <dd className="mt-1 text-xl font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        <section className="grid gap-3 p-4 sm:p-6 md:grid-cols-[14rem_1fr] md:gap-8">
          <div>
            <h2 className="font-bold">{t.language}</h2>
            <p className="text-sm text-muted-foreground">{tr("Bahasa tampilan aplikasi")}</p>
          </div>
          <form action={setLanguage} className="grid grid-cols-2 gap-1 self-start rounded-lg border border-border bg-background p-1 sm:w-72">
            {([["id", "Indonesia"], ["en", "English"]] as const).map(([value, name]) => (
              <button key={value} type="submit" name="lang" value={value} aria-pressed={lang === value}
                className={`h-9 rounded-md text-sm font-semibold ${lang === value ? "bg-card text-primary shadow-sm" : "text-muted-foreground"}`}>
                {name}
              </button>
            ))}
          </form>
        </section>
        <section className="grid gap-4 p-4 sm:p-6 md:grid-cols-[14rem_1fr] md:gap-8">
          <div>
            <h2 className="font-bold">{tr("Ganti password")}</h2>
            <p className="text-sm text-muted-foreground">{tr("Jaga keamanan akun Anda")}</p>
          </div>
          <PasswordForm />
        </section>
        <form action={logout} className="p-4 sm:flex sm:justify-end sm:px-6">
          <Button type="submit" variant="ghost" className="w-full border border-border sm:w-auto sm:px-8">{t.logout}</Button>
        </form>
      </Card>
    </Shell>
  );
}
