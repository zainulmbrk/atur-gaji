"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";

const schema = z.object({
  date: z.string().date(),
  category: z.string().min(1).max(60),
  note: z.string().max(100),
  amount: z.number().int().min(1).max(2_000_000_000),
});

export async function addTransaction(input: unknown) {
  const userId = await requireUserId();
  const parsed = schema.safeParse(input);
  if (!parsed.success) return "Lengkapi tanggal, pos, dan jumlah.";
  await db.transaction.create({ data: { ...parsed.data, userId } });
  revalidatePath("/", "layout");
  return "Tersimpan.";
}

export async function deleteTransaction(id: string) {
  const userId = await requireUserId();
  await db.transaction.deleteMany({ where: { id: z.string().parse(id), userId } });
  revalidatePath("/", "layout");
}
