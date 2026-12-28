"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

export async function setLanguage(form: FormData) {
  const lang = form.get("lang") === "en" ? "en" : "id";
  (await cookies()).set("lang", lang, { path: "/", maxAge: 31536000, sameSite: "lax" });
  revalidatePath("/", "layout");
}
