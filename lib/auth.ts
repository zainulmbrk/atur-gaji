import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";

const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET minimal 32 karakter");
  return new TextEncoder().encode(s);
};

export async function createSession(userId: string) {
  const token = await new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject(userId).setExpirationTime("7d").sign(secret());
  (await cookies()).set("session", token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 604800,
  });
}

export async function requireUserId() {
  const token = (await cookies()).get("session")?.value;
  const key = secret();
  const userId = token ? await jwtVerify(token, key).then((r) => r.payload.sub, () => undefined) : undefined;
    const user = userId
    ? await db.user.findUnique({ where: { id: userId }, select: { id: true } })
    : null;
  if (!user) redirect("/login");
  return user.id;
}
