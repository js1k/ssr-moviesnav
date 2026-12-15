import type { Metadata } from "next";
import { assetUrl } from "./assets";
import type { Site } from "./catalog";
import { defaultLocale, languages, locales, localPath, type Language, type Locale } from "./i18n";

export const siteName = "FlickAtlas";
export const origin = new URL(process.env.SITE_URL || "https://freemoviewebsites.club").origin;
export const absolute = (path: string) => new URL(path, origin).href;
export const websiteId = (locale: Locale) => absolute(localPath(locale)) + "#website";

export function languageAlternates(path: string) {
  return {
    ...Object.fromEntries(locales.map((locale) => {
      // Use the two-letter Tagalog code for the /fil translation in search alternates.
      const hreflang = locale === "fil" ? "tl" : languages[locale].tag;
      return [hreflang, absolute(localPath(locale, path))];
    })),
    "x-default": absolute(localPath(defaultLocale, path)),
  };
}

type ShareImage = { url: string; width: number; height: number; type: string; alt: string };
export function pageMeta({ locale, t }: Language, name: string, description: string | undefined, path: string, { index = true, image }: { index?: boolean; image?: ShareImage } = {}): Metadata {
  const url = absolute(localPath(locale, path));
  const title = path === "/" ? t.brand + " | " + name : name + " | " + siteName;
  const share = image || { url: absolute(assetUrl("/images/share.jpg")), width: 1200, height: 630, type: "image/jpeg", alt: siteName + " · " + t.tagline };
  return {
    title, description,
    alternates: { canonical: url, languages: index ? languageAlternates(path) : undefined },
    robots: { index, follow: true, "max-image-preview": index ? "large" : undefined },
    openGraph: { type: "website", locale: languages[locale].og, siteName, title, description, url, images: [share] },
    twitter: { card: "summary_large_image", title, description, images: [share] },
  };
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function pageSchema(locale: Locale, path: string, name: string, description: string | undefined) {
  const url = absolute(localPath(locale, path));
  return {
    "@context": "https://schema.org", "@id": url + "#webpage",
    url, name, description, inLanguage: languages[locale].tag, isPartOf: { "@id": websiteId(locale) },
    breadcrumb: path === "/" ? undefined : { "@id": url + "#breadcrumb" },
  };
}

export function DirectorySchema({ items, name, description, path, locale }: {
  items: Site[]; name: string; description: string; path: string; locale: Locale;
}) {
  return <JsonLd data={{
    ...pageSchema(locale, path, name, description), "@type": "CollectionPage",
    mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map((site, i) => ({
      "@type": "ListItem", position: i + 1, name: site.name, url: absolute(localPath(locale, "/site/" + site.slug)),
    })) },
  }} />;
}
