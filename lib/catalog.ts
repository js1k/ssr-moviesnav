import { cache } from "react";
import { assetUrl } from "./assets";
import entries from "@/data/sites.json";
import snapshots from "@/data/metadata.json";
import summarySources from "@/data/summary-sources.json";
import brandNames from "@/data/brand-names.json";
import { categories, domain } from "./categories";
import { dictionaries } from "./dictionaries";
import { interpolate, languages, type Language, type Locale } from "./i18n";
import zh from "@/data/summaries/zh.json";
import en from "@/data/summaries/en.json";
import fr from "@/data/summaries/fr.json";
import ar from "@/data/summaries/ar.json";
import hi from "@/data/summaries/hi.json";
import id from "@/data/summaries/id.json";
import ru from "@/data/summaries/ru.json";
import es from "@/data/summaries/es.json";
import pt from "@/data/summaries/pt.json";
import fil from "@/data/summaries/fil.json";

export const referenceUrl = "https://www.bestfreestreaming.org/";
// Update after checking the source ranking, independently of homepage metadata refreshes.
export const rankingsCheckedOn = "2026-12-11";
type Snapshot = (typeof snapshots)[keyof typeof snapshots] & { descriptionSourceUrl?: string };
export const metadataBySite: Partial<Record<string, Snapshot>> = snapshots;
type BrandName = { name: string; sourceUrl: string };
const brands: Record<string, Partial<Record<Locale, BrandName>>> = brandNames;
const summaries: Record<Locale, Record<string, string>> = { zh, en, fr, ar, hi, id, ru, es, pt, fil };
const reviewedDescriptions: Record<string, string> = summarySources;

export const getSites = cache((locale: Locale) => entries.map(({ access, accessNotes, ...entry }) => {
  const official = brands[entry.slug]?.[locale];
  const original = metadataBySite[entry.slug]?.description?.trim() || "";
  // Entries without a source description can have a summary based on the homepage or its saved preview.
  const summary = original === (reviewedDescriptions[entry.slug] || "") ? summaries[locale][entry.slug] : "";
  const labels = dictionaries[locale].access;
  const notes: Partial<Record<Locale, string>> | undefined = accessNotes;
  const accessNote = notes?.[locale] || (access ? labels[access as keyof typeof labels] : undefined);
  return {
    ...entry, name: official?.name || entry.name, canonicalName: entry.name, brandSourceUrl: official?.sourceUrl,
    logo: entry.logo ? assetUrl(entry.logo) : undefined, preview: entry.preview ? assetUrl(entry.preview) : undefined,
    categories: categories.filter((c) => entry.categories.includes(c.slug)).map((c) => c.slug),
    description: summary || accessNote || original, accessNote, untranslated: Boolean(original && !summary && !accessNote),
  };
}));
export type Site = ReturnType<typeof getSites>[number];

export function listingDescription(site: Site, { locale, t }: Language) {
  const categoryList = new Intl.ListFormat(languages[locale].tag).format(site.categories.map((slug) => t.names[slug]));
  return interpolate(site.archived ? t.archivedIntro : t.siteIntro, {
    name: site.name, categories: categoryList, domain: domain(site.url), listing: site.listing?.name || "BestFreeStreaming",
  });
}

export function findSites(query: string, language: Language) {
  const { locale, t } = language;
  const normalize = (text: string) => text.normalize("NFKC").toLocaleLowerCase(languages[locale].tag);
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  return getSites(locale).filter((site) => {
    const source = metadataBySite[site.slug];
    const aliases = Object.values(brands[site.slug] || {}).map((brand) => brand.name);
    const terms = normalize([site.name, site.canonicalName, site.slug, ...aliases, site.url, source?.title, source?.description,
      site.description, site.listing?.name, ...site.categories, ...site.categories.map((slug) => t.names[slug])].join(" "));
    return words.every((word) => terms.includes(word));
  });
}
