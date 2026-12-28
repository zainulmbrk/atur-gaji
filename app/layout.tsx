import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/components/lang-provider";
import { getText } from "@/lib/i18n";

const font = Plus_Jakarta_Sans({ subsets: ["latin"] });
export const metadata: Metadata = { title: "Atur Gaji", description: "Anggaran bulanan" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang } = await getText();
  return (
    <html lang={lang}>
      <body className={font.className}>
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
