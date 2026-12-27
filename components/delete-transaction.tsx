"use client";

import { useRef } from "react";
import { deleteTransaction } from "@/app/transaksi/actions";
import { Button } from "@/components/ui/button";

export function DeleteTransaction({ id, label }: { id: string; label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <Button variant="ghost" onClick={() => dialog.current?.showModal()}>Hapus</Button>
      <dialog ref={dialog} aria-label="Konfirmasi hapus"
        className="m-auto w-[min(22rem,calc(100%-2rem))] rounded-xl border border-border bg-card p-5 text-foreground backdrop:bg-black/40">
        <p className="font-bold">Hapus {label}?</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={async () => { dialog.current?.close(); await deleteTransaction(id); }}>Hapus</Button>
          <Button autoFocus onClick={() => dialog.current?.close()}>Batal</Button>
        </div>
      </dialog>
    </>
  );
}
