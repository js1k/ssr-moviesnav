"use client";
import { createContext, useContext } from "react";
import type { Language } from "@/lib/i18n";

const LanguageContext = createContext<Language | null>(null);
export const LanguageProvider = LanguageContext.Provider;

export function useLanguage() {
  const language = useContext(LanguageContext);
  if (!language) throw new Error("Missing LanguageProvider");
  return language;
}
