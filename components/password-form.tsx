"use client";

import { useState, useTransition } from "react";
import { changePassword } from "@/app/profil/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const empty = { current: "", next: "", confirm: "" };
const fields = [
  ["current", "Password lama", "current-password"],
  ["next", "Password baru", "new-password"],
  ["confirm", "Ulangi password baru", "new-password"],
] as const;

export function PasswordForm() {
  const [values, setValues] = useState(empty);
  const [show, setShow] = useState(false);
  const [status, setStatus] = useState("");
  const [pending, start] = useTransition();
  const { current, next, confirm } = values;
  const ready = current.length > 0 && next.length >= 8 && next === confirm;
  const success = status === "Password berhasil diganti.";

  const hint = {
    current: "",
    next: next && next.length < 8 ? `Kurang ${8 - next.length} karakter lagi` : "Minimal 8 karakter",
    confirm: confirm ? (confirm === next ? "Password cocok" : "Belum sama") : "",
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(values).forEach(([k, v]) => data.set(k, v));
    start(async () => {
      try {
        const message = await changePassword("", data);
        setStatus(message);
        if (message === "Password berhasil diganti.") setValues(empty);
      } catch {
        setStatus("Gagal mengganti password. Coba lagi.");
      }
    });
  };

  return (
    <Card>
      <form onSubmit={submit} className="space-y-4">
        <h2 className="text-lg font-bold">Ganti password</h2>
        {fields.map(([name, label, autoComplete]) => (
          <div key={name} className="space-y-1 text-sm">
            <label htmlFor={name} className="font-semibold">{label}</label>
            <Input id={name} type={show ? "text" : "password"} autoComplete={autoComplete} maxLength={72} required
              value={values[name]}
              onChange={(e) => { setStatus(""); setValues((v) => ({ ...v, [name]: e.target.value })); }} />
            {hint[name] && <p className="text-xs text-muted-foreground">{hint[name]}</p>}
          </div>
        ))}
        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="size-4 accent-primary" />
          Tampilkan password
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <p role="status" className={success ? "text-sm font-semibold text-primary" : "text-sm font-semibold text-destructive"}>{status}</p>
          <Button type="submit" className="ml-auto" disabled={pending || !ready}>{pending ? "Menyimpan..." : "Simpan password"}</Button>
        </div>
      </form>
    </Card>
  );
}
