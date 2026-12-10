import type { Metadata } from "next";
import type { Site } from "./catalog";

export const origin = new URL(process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL : "http://localhost:3000")).origin;
export const absolute = (path: string) => new URL(path, origin).href;
export const siteDescription = "FrameAtlas 幕集收录电影、剧集、动漫、体育与纪录片站点。按分类浏览中文介绍、首页原文及访问入口，找到想看的内容。";

export function pageMeta(title: string, description: string, path: string, index = true): Metadata {
  return {
    title, description,
    alternates: { canonical: absolute(path) },
    robots: { index, follow: true },
    openGraph: {
      type: "website", locale: "zh_CN", siteName: "FrameAtlas 幕集", title, description, url: absolute(path),
      images: [{ url: absolute("/images/share.jpg"), width: 1200, height: 630, alt: "FrameAtlas 幕集 · 流媒体导航" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [absolute("/images/share.jpg")] },
  };
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function DirectorySchema({ items, name, path }: { items: Site[]; name: string; path: string }) {
  return <JsonLd data={{
    "@context": "https://schema.org", "@type": "CollectionPage", name, url: absolute(path), inLanguage: "zh-CN",
    mainEntity: { "@type": "ItemList", numberOfItems: items.length, itemListElement: items.map((s, i) => ({
      "@type": "ListItem", position: i + 1, name: s.name, url: absolute("/site/" + s.slug),
    })) },
  }} />;
}
