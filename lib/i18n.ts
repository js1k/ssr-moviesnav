import type en from "@/data/locales/en.json";

export const languages = {
  zh: { label: "简体中文", tag: "zh-CN", og: "zh_CN" },
  en: { label: "English", tag: "en", og: "en_US" },
  fr: { label: "Français", tag: "fr", og: "fr_FR" },
  ar: { label: "العربية", tag: "ar", og: "ar_SA" },
  hi: { label: "हिन्दी", tag: "hi", og: "hi_IN" },
  id: { label: "Bahasa Indonesia", tag: "id", og: "id_ID" },
  ru: { label: "Русский", tag: "ru", og: "ru_RU" },
  es: { label: "Español", tag: "es", og: "es_ES" },
  pt: { label: "Português", tag: "pt", og: "pt_BR" },
  fil: { label: "Filipino", tag: "fil", og: "fil_PH" },
} as const;
export type Locale = keyof typeof languages;
export type Messages = typeof en;
export type Language = { locale: Locale; t: Messages };
export const locales = Object.keys(languages) as Locale[];
export const defaultLocale: Locale = "zh";
export function isLocale(value: string | undefined): value is Locale {
  return !!value && Object.hasOwn(languages, value);
}

// Chinese keeps its original public URLs, including existing directory bookmarks.
export function localPath(locale: Locale, path = "/") {
  if (locale === defaultLocale) return path;
  if (path === "/") return "/" + locale;
  if (path.startsWith("/#")) return "/" + locale + path.slice(1);
  return "/" + locale + path;
}
export function interpolate(message: string, values: Record<string, string>) {
  return message.replace(/\{(\w+)\}/g, (token, key: string) => values[key] ?? token);
}
