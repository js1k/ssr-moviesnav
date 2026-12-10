import entries from "@/data/sites.json";
import snapshots from "@/data/metadata.json";

export const categories = [
  { slug: "movies", name: "电影", icon: "film", description: "浏览电影点播平台、经典片库与独立短片。" },
  { slug: "series", name: "剧集", icon: "tv", description: "查找中外电视剧、亚洲剧集和直播频道。" },
  { slug: "anime", name: "动漫", icon: "spark", description: "发现动画短片、当季番剧与动漫资源目录。" },
  { slug: "sports", name: "体育", icon: "ball", description: "查找赛事直播、运动影像与比赛回放。" },
  { slug: "documentary", name: "纪录片", icon: "camera", description: "从太空探索到人物故事，按站点浏览纪实影像。" },
  { slug: "indexes", name: "资源索引", icon: "layers", description: "查找影片的播出平台、剧集资源及专题目录。" },
] as const;

export type Category = (typeof categories)[number];
export type Site = (typeof entries)[number];
export type Snapshot = (typeof snapshots)[keyof typeof snapshots];
export const sites: Site[] = entries;
export const metadataBySite: Record<string, Snapshot> = snapshots;

export function domain(url: string) {
  return new URL(url).hostname.replace(/^www\./, "");
}

export function findSites(query: string) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return sites.filter((site) => {
    const { title, description } = metadataBySite[site.slug];
    const terms = categories.filter((c) => site.categories.includes(c.slug)).map((c) => c.name);
    const content = [site.name, site.url, site.intro, title, description, ...terms].join(" ").toLowerCase();
    return words.every((word) => content.includes(word));
  });
}
