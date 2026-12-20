import { siteConfig, type Locale } from "@/config/site";
import { commonDict } from "./dict";

export function isValidLocale(val: string | undefined): val is Locale {
  return !!val && (siteConfig.locales as readonly string[]).includes(val);
}

export function getDictionary(locale: Locale = siteConfig.defaultLocale): Record<string, string> {
  return commonDict[locale] ?? commonDict[siteConfig.defaultLocale];
}

export function translate(locale: Locale, key: string): string {
  return commonDict[locale]?.[key] ?? commonDict[siteConfig.defaultLocale]?.[key] ?? key;
}
