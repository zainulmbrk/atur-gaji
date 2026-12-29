"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";

const money = z.coerce.number().int().min(1).max(2_000_000_000);

export async function addGoal(form: FormData) {
  const userId = await requireUserId();
  const data = z.object({
    name: z.string().trim().min(1).max(60),
    amount: money,
    deadline: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  }).parse(Object.fromEntries(form));
  await db.goal.create({ data: { ...data, userId } });
  revalidatePath("/target");
}

export async function addDeposit(id: string, form: FormData) {
  const userId = await requireUserId();
  const value = money.parse(form.get("value"));
  const goal = await db.goal.findFirst({ where: { id, userId } });
  if (!goal) return;
  // terkumpul tidak boleh melebihi nominal target
  await db.goal.update({ where: { id }, data: { saved: Math.min(goal.amount, goal.saved + value) } });
  revalidatePath("/target");
}

export async function deleteGoal(id: string) {
  const userId = await requireUserId();
  await db.goal.deleteMany({ where: { id, userId } });
  revalidatePath("/target");
}

export async function deleteWedding() {
  const userId = await requireUserId();
  // rincian biaya dan setoran ikut terhapus (cascade); setoran di anggaran bulanan tetap
  await db.wedding.deleteMany({ where: { userId } });
  revalidatePath("/target");
  revalidatePath("/nikah");
}
