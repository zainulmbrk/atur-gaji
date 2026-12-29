"use client";

import { useRouter } from "next/navigation";
import { useEffect, useTransition } from "react";
import { useTr } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const tr = useTr();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  useEffect(() => console.error(error), [error]);

  // muat ulang data server, lalu render ulang halaman
  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <main className="mx-auto max-w-sm p-4 pt-16">
      <Card className="space-y-3 text-center">
        <h1 className="text-2xl font-extrabold">{tr("Ada gangguan")}</h1>
        <p className="text-sm">{tr("Data tidak bisa dimuat. Coba lagi sebentar.")}</p>
        <Button className="w-full" onClick={retry} disabled={pending}>{tr("Coba lagi")}</Button>
        {error.digest && <p className="text-xs text-muted-foreground">Kode: {error.digest}</p>}
      </Card>
    </main>
  );
}
