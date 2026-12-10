import { Breadcrumb } from "@/components/Breadcrumb";
import { Directory } from "@/components/Directory";
import { Icon } from "@/components/Icon";
import { findSites } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";
export const dynamic = "force-dynamic";
export const metadata = pageMeta("搜索站点 · FrameAtlas 幕集","按名称、域名、分类或首页介绍检索站点。","/search",false);
export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const query = (Array.isArray(raw) ? raw[0] : raw || "").trim().slice(0,120);
  return <><Breadcrumb here="搜索"/><div className="page-intro"><h1>搜索站点</h1><form className="page-search" action="/search"><Icon name="search"/><input type="search" name="q" aria-label="搜索关键词" placeholder="输入站点名称、分类或关键词" defaultValue={query} maxLength={120}/><button className="primary">搜索</button></form></div><Directory items={findSites(query)} heading={query ? "搜索结果" : "全部站点"} search showFilters={false}/></>;
}
