"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

export function LeaveGuard({ when }: { when: boolean }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const allow = useRef(false);
  const [leave, setLeave] = useState<(() => void) | null>(null);

  useEffect(() => {
    if (leave) dialog.current?.showModal();
  }, [leave]);

  useEffect(() => {
    if (!when) return;
    const hold = (e: Event, next: () => void) => {
      e.preventDefault();
      e.stopPropagation();
      setLeave(() => next);
    };
    const click = (e: MouseEvent) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      const a = (e.target as Element).closest("a[href]");
      const href = a?.getAttribute("href");
      if (href && href !== location.pathname + location.search) hold(e, () => router.push(href));
    };
    const submit = (e: SubmitEvent) => {
      const form = e.target as HTMLFormElement;
      if (allow.current || form.method === "dialog") return;
      const submitter = e.submitter;
      hold(e, () => {
        allow.current = true;
        form.requestSubmit(submitter);
      });
    };
    const unload = (e: BeforeUnloadEvent) => {
      if (!allow.current) e.preventDefault();
    };
    window.addEventListener("click", click, true);
    window.addEventListener("submit", submit, true);
    window.addEventListener("beforeunload", unload);
    return () => {
      window.removeEventListener("click", click, true);
      window.removeEventListener("submit", submit, true);
      window.removeEventListener("beforeunload", unload);
    };
  }, [when, router]);

  const close = () => dialog.current?.close();

  return (
    <dialog ref={dialog} onClose={() => setLeave(null)} aria-labelledby="leave-title"
      className="m-auto w-[min(22rem,calc(100%-2rem))] rounded-xl border border-border bg-card p-5 text-foreground shadow-xl backdrop:bg-black/40">
      <h2 id="leave-title" className="font-bold">Perubahan belum disimpan</h2>
      <p className="mt-2 text-sm text-muted-foreground">Kalau halaman ini ditinggalkan, perubahan Anda akan hilang.</p>
      <div className="mt-4 flex justify-end gap-2">
        <Button variant="ghost" onClick={() => { close(); leave?.(); }}>Tinggalkan</Button>
        <Button autoFocus onClick={close}>Tetap di sini</Button>
      </div>
    </dialog>
  );
}
