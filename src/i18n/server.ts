import { cookies } from "next/headers";
import { siteConfig, type Locale } from "@/config/site";
import { getDictionary, isValidLocale, translate } from "./index";

export async function getServerLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const raw = cookieStore.get("locale")?.value;
  return isValidLocale(raw) ? raw : siteConfig.defaultLocale;
}

export async function getServerI18n() {
  const locale = await getServerLocale();
  const dict = getDictionary(locale);
  const t = (key: string) => translate(locale, key);
  return { locale, dict, t };
}
