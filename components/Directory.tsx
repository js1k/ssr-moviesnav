"use client";
import { useState } from "react";
import Link from "next/link";
import { categories, domain, type Site } from "@/lib/catalog";
import { SaveButton, useLibrary } from "./Library";
import { Icon } from "./Icon";

export function Logo({ site, size = 48 }: { site: Site; size?: number }) {
  return <span className={"site-logo logo-" + site.slug} style={{ width: size, height: size }}>
    <img src={site.logo} width={size} height={size} alt={site.name + " Logo"} loading="lazy"/>
  </span>;
}
export function SiteCard({ site }: { site: Site }) {
  return <article className="site-card">
    <div className="card-top"><Link href={"/site/" + site.slug} className="card-id">
      <Logo site={site}/><div><h3>{site.name}</h3><span className="domain">{domain(site.url)}</span></div>
    </Link><SaveButton id={site.slug} name={site.name}/></div>
    <p className="card-copy">{site.intro}</p>
    <div className="card-foot"><div className="tags">{site.categories.slice(0, 2).map((slug) => <Link key={slug} href={"/category/" + slug}>{categories.find((c) => c.slug === slug)?.name}</Link>)}</div>
      <a href={site.url} className="visit" target="_blank" rel="noopener noreferrer" aria-label={"访问 " + site.name + "（新窗口）"} title={"访问 " + site.name}><Icon name="external" size={16}/></a>
    </div>
  </article>;
}
export function CategoryLinks({ active = "all" }: { active?: string }) {
  return <nav className="filters" aria-label="按内容分类">
    {[{ slug: "all", name: "全部站点", icon: "grid" }, ...categories].map((c) => <Link key={c.slug} href={c.slug === "all" ? "/#directory" : "/category/" + c.slug} className={"filter " + (c.slug === active ? "selected" : "")} aria-current={c.slug === active ? "page" : undefined}><Icon name={c.icon} size={15}/>{c.name}</Link>)}
  </nav>;
}
export function Directory({ items, active = "all", heading = "探索站点", showFilters = true, saved = false, search = false }: { items: Site[]; active?: string; heading?: string; showFilters?: boolean; saved?: boolean; search?: boolean }) {
  const [sort, setSort] = useState("recommended");
  const { ids, ready } = useLibrary();
  let view = saved ? items.filter((s) => ids.includes(s.slug)) : items;
  if (sort === "alphabet") view = [...view].sort((a,b) => a.name.localeCompare(b.name, "zh-CN"));
  return <section className="directory" id="directory" aria-labelledby="directory-title">
    <div className="section-head"><div className="section-heading"><h2 id="directory-title">{heading}</h2><span className="count">{saved && !ready ? "…" : view.length}</span></div>
      <label className="sort"><Icon name="sort" size={16}/><select aria-label="站点排序" value={sort} onChange={(e) => setSort(e.target.value)}><option value="recommended">推荐排序</option><option value="alphabet">名称排序</option></select><Icon name="down" size={12}/></label>
    </div>
    {showFilters && <CategoryLinks active={active}/>}
    {view.length > 0 ? <div className="card-grid">{view.map((s) => <SiteCard key={s.slug} site={s}/>)}</div> :
      <div className="empty"><Icon name={saved ? "bookmark" : "search"} size={34}/><h3>{saved && !ready ? "正在读取收藏…" : saved ? "还没有收藏站点" : "没有找到匹配的站点"}</h3><p>{saved ? "点击站点卡片上的书签，即可将它保存在此浏览器中。" : search ? "试试站点名称、域名，或「电影」「动漫」等分类词。" : "浏览其他分类，寻找想看的内容。"}</p><Link href="/#directory" className="primary">浏览全部站点<Icon name="arrow" size={15}/></Link></div>}
  </section>;
}
