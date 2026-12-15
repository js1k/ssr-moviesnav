import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { defaultLocale, isLocale, type Language, type Locale, type Messages } from "./i18n";
import zh from "@/data/locales/zh.json";
import en from "@/data/locales/en.json";
import fr from "@/data/locales/fr.json";
import ar from "@/data/locales/ar.json";
import hi from "@/data/locales/hi.json";
import id from "@/data/locales/id.json";
import ru from "@/data/locales/ru.json";
import es from "@/data/locales/es.json";
import pt from "@/data/locales/pt.json";
import fil from "@/data/locales/fil.json";

export const dictionaries: Record<Locale, Messages> = { zh, en, fr, ar, hi, id, ru, es, pt, fil };

export async function getLanguage(fallback = false): Promise<Language> {
  const requested = await lang();
  if (!isLocale(requested) && !fallback) notFound();
  const locale = isLocale(requested) ? requested : defaultLocale;
  return { locale, t: dictionaries[locale] };
}
