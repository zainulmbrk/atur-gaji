"use client";

import { createContext, useContext } from "react";
import { type Lang, translate } from "@/lib/phrases";

const LangContext = createContext<Lang>("id");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export function useTr() {
  const lang = useContext(LangContext);
  return (text: string) => translate(lang, text);
}
