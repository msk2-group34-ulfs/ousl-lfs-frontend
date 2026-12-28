
"use client";

import { useEffect, type ReactNode } from "react";
import i18n from "@/i18n/i18n";

interface LanguageProviderProps {
  children: ReactNode;
}

export default function LanguageProvider({
  children,
}: LanguageProviderProps) {
  useEffect(() => {
    const savedLanguage = localStorage.getItem("app-language");

    if (savedLanguage && ["en", "si", "ta"].includes(savedLanguage)) {
      void i18n.changeLanguage(savedLanguage);
    }
  }, []);

  return <>{children}</>;
}
