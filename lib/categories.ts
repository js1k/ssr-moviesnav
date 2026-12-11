import { interpolate, type Messages } from "./i18n";

export const categories = [
  { slug: "movies", icon: "film" }, { slug: "series", icon: "tv" },
  { slug: "anime", icon: "spark" }, { slug: "sports", icon: "ball" },
  { slug: "torrent", icon: "layers" }, { slug: "indexes", icon: "compass" },
] as const;
export type Category = (typeof categories)[number]["slug"];
export function categoryTitle(t: Messages, slug: Category) {
  if (slug === "movies") return t.moviesTitle;
  return interpolate(t.categoryHeading, { category: t.names[slug] });
}
export const domain = (url: string) => new URL(url).hostname.replace(/^www\./, "");
