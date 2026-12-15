import { cache } from "react";
import { assetUrl } from "./assets";
import entries from "@/data/sites.json";
import snapshots from "@/data/metadata.json";
import brandNames from "@/data/brand-names.json";
import { categories } from "./categories";
import { languages, type Language, type Locale } from "./i18n";
export const referenceUrl = "https://www.bestfreestreaming.org/";
// Update after checking the source ranking, independently of homepage metadata refreshes.
export const rankingsCheckedOn = "2026-12-11";
type Poster = { path: string; width: number; height: number; sourceUrl: string; pageUrl: string; tag: string };
type Snapshot = {
  title: string; description: string; descriptionSource: string; sourceUrl: string;
  fetchedAt: string; checkedAt: string; issue: string; poster?: Poster;
};
type Entry = {
  slug: string; name: string; url: string; categories: string[]; rank: number | null;
  adScore: string | null; archived: boolean; logo?: string; preview?: string; previewSourceUrl?: string;
  listing?: { name: string; url: string }; collection?: string;
  example?: { name: string; url: string; check: string; checkedAt: string };
  accessNotes?: Partial<Record<Locale, string>>;
};
export const metadataBySite: Partial<Record<string, Snapshot>> = snapshots;
type BrandName = { name: string; sourceUrl: string };
const brands: Record<string, Partial<Record<Locale, BrandName>>> = brandNames;
const catalog: Entry[] = entries;

export const getSites = cache((locale: Locale) => catalog.map(({ accessNotes, ...entry }) => {
  const official = brands[entry.slug]?.[locale];
  const meta = metadataBySite[entry.slug];
  return {
    ...entry, name: official?.name || entry.name, canonicalName: entry.name, brandSourceUrl: official?.sourceUrl,
    logo: entry.logo ? assetUrl(entry.logo) : undefined, preview: entry.preview ? assetUrl(entry.preview) : undefined,
    categories: categories.filter((c) => entry.categories.includes(c.slug)).map((c) => c.slug),
    description: meta?.descriptionSource === "description" ? meta.description : "",
    accessNote: accessNotes?.[locale],
  };
}));
export type Site = ReturnType<typeof getSites>[number];

export function findSites(query: string, language: Language) {
  const { locale, t } = language;
  const normalize = (text: string) => text.normalize("NFKC").toLocaleLowerCase(languages[locale].tag);
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  return getSites(locale).filter((site) => {
    const source = metadataBySite[site.slug];
    const aliases = Object.values(brands[site.slug] || {}).map((brand) => brand.name);
    const terms = normalize([site.name, site.canonicalName, site.slug, ...aliases, site.url, source?.title,
      site.description, site.listing?.name, ...site.categories, ...site.categories.map((slug) => t.names[slug])].join(" "));
    return words.every((word) => terms.includes(word));
  });
}
