import type { MetadataRoute } from "next";
import { absolute } from "@/lib/seo";
import { categories, metadataBySite, sites } from "@/lib/catalog";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absolute("/") },
    ...categories.map((c) => ({ url: absolute("/category/" + c.slug) })),
    ...sites.map((s) => ({ url: absolute("/site/" + s.slug), lastModified: metadataBySite[s.slug].fetchedAt })),
  ];
}
