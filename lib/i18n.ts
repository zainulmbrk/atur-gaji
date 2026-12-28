import "server-only";
import { cookies } from "next/headers";

export const dictionary = {
  id: {
    locale: "id-ID",
    menu: { "/": "Beranda", "/anggaran": "Budget", "/transaksi": "Catatan", "/riwayat": "Riwayat", "/target": "Impian", "/profil": "Akun" },
    wedding: "Rencana nikah",
    open: "Buka",
    logout: "Keluar",
    month: "Bulan",
    language: "Bahasa",
  },
  en: {
    locale: "en-GB",
    menu: { "/": "Overview", "/anggaran": "Budget", "/transaksi": "Activity", "/riwayat": "History", "/target": "Goals", "/profil": "Profile" },
    wedding: "Wedding plan",
    open: "Open",
    logout: "Log out",
    month: "Month",
    language: "Language",
  },
};

export async function getText() {
  const lang: "id" | "en" = (await cookies()).get("lang")?.value === "en" ? "en" : "id";
  return { lang, t: dictionary[lang] };
}
