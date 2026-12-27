"use server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";

const schema = z.object({
  current: z.string().min(1).max(72),
  next: z.string().min(8).max(72),
  confirm: z.string(),
});

export async function changePassword(_: string, form: FormData) {
  const userId = await requireUserId();
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "Password baru minimal 8 karakter.";
  const { current, next, confirm } = parsed.data;
  if (next !== confirm) return "Konfirmasi password tidak sama.";
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user || !(await bcrypt.compare(current, user.passwordHash))) return "Password lama salah.";
  await db.user.update({ where: { id: userId }, data: { passwordHash: await bcrypt.hash(next, 12) } });
  return "Password berhasil diganti.";
}
