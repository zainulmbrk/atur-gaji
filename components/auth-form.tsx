"use client";

import { useTr } from "@/components/lang-provider";
import Link from "next/link";
import { useActionState } from "react";
import { authenticate } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const tr = useTr();
  const [error, action, pending] = useActionState(authenticate.bind(null, mode), "");
  const isLogin = mode === "login";
  return (
    <main className="mx-auto max-w-sm p-4 pt-16">
      <Card>
        <form action={action} className="space-y-3">
          <h1 className="text-2xl font-extrabold">{isLogin ? tr("Masuk") : tr("Buat akun")}</h1>
          <Input name="email" type="email" placeholder="Email" aria-label="Email" required />
          <Input name="password" type="password" placeholder={tr("Password (min. 8 karakter)")} aria-label="Password" minLength={8} required />
          {error && <p role="alert" className="text-sm text-destructive">{tr(error)}</p>}
          <Button type="submit" className="w-full" disabled={pending}>{isLogin ? tr("Masuk") : tr("Daftar")}</Button>
          <Link className="block text-center text-sm underline" href={isLogin ? "/register" : "/login"}>
            {isLogin ? tr("Belum punya akun? Daftar") : tr("Sudah punya akun? Masuk")}
          </Link>
        </form>
      </Card>
    </main>
  );
}
