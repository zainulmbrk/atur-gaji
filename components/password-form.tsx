"use client";

import { useTr } from "@/components/lang-provider";
import { useState, useTransition } from "react";
import { changePassword } from "@/app/profil/actions";
import { Button } from "@/components/ui/button";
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
  const tr = useTr();
  const { current, next, confirm } = values;
  const ready = current.length > 0 && next.length >= 8 && next === confirm;
  const success = status === "Password berhasil diganti.";

  const hint = {
    current: "",
    next: next && next.length < 8 ? `${8 - next.length} ${tr("karakter lagi")}` : tr("Minimal 8 karakter"),
    confirm: confirm ? tr(confirm === next ? "Password cocok" : "Belum sama") : "",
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
      <form onSubmit={submit} className="w-full max-w-md space-y-4">
        {fields.map(([name, label, autoComplete]) => (
          <div key={name} className="space-y-1 text-sm">
            <label htmlFor={name} className="font-semibold">{tr(label)}</label>
            <Input id={name} type={show ? "text" : "password"} autoComplete={autoComplete} maxLength={72} required
              value={values[name]}
              onChange={(e) => { setStatus(""); setValues((v) => ({ ...v, [name]: e.target.value })); }} />
            {hint[name] && <p className="text-xs text-muted-foreground">{hint[name]}</p>}
          </div>
        ))}
        <label className="flex w-fit cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="size-4 accent-primary" />
          {tr("Tampilkan password")}
        </label>
        <div className="flex flex-col gap-2 sm:flex-row-reverse sm:items-center sm:justify-end sm:gap-3">
          <p role="status" className={success ? "text-sm font-semibold text-primary" : "text-sm font-semibold text-destructive"}>{tr(status)}</p>
          <Button type="submit" className="w-full sm:w-auto" disabled={pending || !ready}>{tr(pending ? "Menyimpan..." : "Simpan password")}</Button>
        </div>
      </form>
  );
}
