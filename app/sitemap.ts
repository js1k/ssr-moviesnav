import type { MetadataRoute } from "next";
import entries from "@/data/sites.json";
import { absolute, languageAlternates } from "@/lib/seo";
import { metadataBySite } from "@/lib/catalog";
import { categories } from "@/lib/categories";
import { locales, localPath } from "@/lib/i18n";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; lastModified?: string }[] = [
    { path: "/" }, { path: "/collection/fmhy" },
    ...categories.map((c) => ({ path: "/category/" + c.slug })),
    ...entries.map((s) => ({ path: "/site/" + s.slug, lastModified: metadataBySite[s.slug]?.fetchedAt || undefined })),
  ];
  return pages.flatMap(({ path, lastModified }) => {
    const alternates = { languages: languageAlternates(path) };
    return locales.map((locale) => ({ url: absolute(localPath(locale, path)), lastModified, alternates }));
  });
}
