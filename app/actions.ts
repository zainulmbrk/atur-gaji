"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, requireUserId } from "@/lib/auth";
import { db } from "@/lib/db";

const credentials = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(72),
});

export async function authenticate(mode: "login" | "register", _: string, form: FormData) {
  const parsed = credentials.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "Isi email yang valid dan password minimal 8 karakter.";
  const { email, password } = parsed.data;
  try {
    let user = await db.user.findUnique({ where: { email } });

    if (mode === "register") {
      if (user) return "Email sudah terdaftar. Silakan masuk.";
      user = await db.user.create({ data: { email, passwordHash: await bcrypt.hash(password, 12) } });
    } else if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return "Email atau password salah.";
    }
    await createSession(user.id);
  } catch (error) {
    console.error("authenticate", error);
    return "Server sedang sibuk. Coba lagi sebentar.";
  }
  // redirect harus di luar try karena bekerja dengan melempar error
  redirect("/");
}

export async function logout() {
  (await cookies()).delete("session");
  redirect("/login");
}

const money = z.number().int().min(0).max(2_000_000_000);
const budgetSchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  savings: money,
  wedding: money,
  expenses: z.array(z.object({ name: z.string().max(60), amount: money })).max(100),
  incomes: z.array(z.object({ name: z.string().max(60), amount: money })).max(100),
});

export async function saveBudget(input: unknown) {
  const userId = await requireUserId();
  const parsed = budgetSchema.safeParse(input);
  if (!parsed.success) return "Gagal menyimpan. Periksa lagi angkanya.";
  const { month, savings, wedding, expenses, incomes } = parsed.data;
  const salary = incomes.reduce((n, i) => n + i.amount, 0); // total pemasukan
  if (salary > 2_000_000_000) return "Total pemasukan terlalu besar.";
  const incomeRows = incomes.map(({ name, amount }, position) => ({ name, amount, position }));
  const rows = expenses.map(({ name, amount }, position) => ({ name, amount, position }));
  await db.budget.upsert({
    where: { userId_month: { userId, month } },
    create: { userId, month, salary, savings, wedding, expenses: { create: rows }, incomes: { create: incomeRows } },
    update: { salary, savings, wedding, expenses: { deleteMany: {}, create: rows }, incomes: { deleteMany: {}, create: incomeRows } },
  });
  revalidatePath("/", "layout");
  return "Tersimpan.";
}

const weddingSchema = z.object({
  date: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
  target: money,
  reserve: z.number().int().min(0).max(100),
  items: z.array(z.object({ name: z.string().max(60), qty: z.number().int().min(0).max(100_000), price: money, paid: money })).max(200),
  deposits: z.array(z.object({ name: z.string().max(60), amount: money })).max(200),
});

export async function saveWedding(input: unknown) {
  const userId = await requireUserId();
  const parsed = weddingSchema.safeParse(input);
  if (!parsed.success) return "Gagal menyimpan. Periksa tanggal dan angkanya.";
  const { items, deposits, ...plan } = parsed.data;
  await db.wedding.upsert({
    where: { userId },
    create: { userId, ...plan, items: { create: items }, deposits: { create: deposits } },
    update: { ...plan, items: { deleteMany: {}, create: items }, deposits: { deleteMany: {}, create: deposits } },
  });
  revalidatePath("/nikah");
  return "Tersimpan.";
}
