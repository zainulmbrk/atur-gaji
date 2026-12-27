import { PasswordForm } from "@/components/password-form";
import { Shell } from "@/components/shell";
import { Card } from "@/components/ui/card";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function Page() {
  const userId = await requireUserId();
  const [user, months, transactions] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { email: true } }),
    db.budget.count({ where: { userId } }),
    db.transaction.count({ where: { userId } }),
  ]);
  const email = user?.email ?? "";
  const month = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Makassar" }).slice(0, 7);

  return (
    <Shell active="/profil" month={month}>
      <div className="mx-auto grid w-full max-w-4xl items-start gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <Card className="text-center">
          <div aria-hidden className="mx-auto grid size-20 place-items-center rounded-full bg-primary text-3xl font-extrabold uppercase text-primary-foreground">
            {email.charAt(0)}
          </div>
          <p className="mt-3 break-all font-bold">{email}</p>
          <dl className="mt-5 grid grid-cols-2 border-t border-border pt-4">
            {[["Bulan dianggarkan", months], ["Transaksi dicatat", transactions]].map(([label, value]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="text-2xl font-extrabold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <PasswordForm />
      </div>
    </Shell>
  );
}
