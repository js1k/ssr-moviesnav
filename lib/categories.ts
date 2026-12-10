export const categories = [
  { slug: "movies", icon: "film" }, { slug: "series", icon: "tv" },
  { slug: "anime", icon: "spark" }, { slug: "sports", icon: "ball" },
  { slug: "torrent", icon: "layers" }, { slug: "indexes", icon: "compass" },
] as const;
export type Category = (typeof categories)[number]["slug"];
export const domain = (url: string) => new URL(url).hostname.replace(/^www\./, "");
