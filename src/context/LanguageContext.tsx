"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Language } from "@/types/platform";
import { getT } from "@/lib/i18n";

interface LanguageContextValue {
  lang: Language;
  dir: "rtl" | "ltr";
  toggleLang: () => void;
  setLang: (l: Language) => void;
  t: ReturnType<typeof getT>;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>("ar");

  useEffect(() => {
    const saved = localStorage.getItem("bunny_lang") as Language | null;
    if (saved === "ar" || saved === "en") {
      const id = setTimeout(() => setLangState(saved), 0);
      return () => clearTimeout(id);
    }
  }, []);

  useEffect(() => {
    const dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    localStorage.setItem("bunny_lang", lang);
  }, [lang]);

  const toggleLang = () => setLangState((prev) => (prev === "ar" ? "en" : "ar"));
  const setLang = (l: Language) => setLangState(l);
  const dir = lang === "ar" ? "rtl" : "ltr";
  const t = getT(lang);

  return (
    <LanguageContext.Provider value={{ lang, dir, toggleLang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside LanguageProvider");
  return ctx;
}
