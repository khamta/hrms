"use client";

import { createContext, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { BASE_PATH } from "@/config/base-path";
import { siteConfig, type Locale } from "@/config/site";
import { translate } from "./index";

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: siteConfig.defaultLocale,
  setLocale: () => {},
  t: (key) => key,
});

export function I18nProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  const setLocale = (next: Locale) => {
    document.cookie = `locale=${next}; path=${BASE_PATH || "/"}; max-age=31536000; SameSite=Lax`;
    setLocaleState(next);
    router.refresh();
  };

  const t = (key: string) => translate(locale, key);

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
