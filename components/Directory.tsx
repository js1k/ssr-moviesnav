"use client";
import { useState } from "react";
import Link from "next/link";
import type { Site } from "@/lib/catalog";
import { categories, categoryTitle, domain } from "@/lib/categories";
import { interpolate, languages, localPath } from "@/lib/i18n";
import { useLanguage } from "./Language";
import { SaveButton, useLibrary } from "./Library";
import { Icon } from "./Icon";

export function Logo({ site, size, title = domain(site.url) }: { site: Site; size?: number; title?: string }) {
  const { t } = useLanguage();
  return <span className={"site-logo logo-" + site.slug} style={{ width: size, height: size }}>
    {site.logo ? <img src={site.logo} width={size || 48} height={size || 48} alt={interpolate(t.logoAlt, { name: site.name })} title={title} aria-hidden="true" loading="lazy"/>
      : <b aria-hidden="true">{Array.from(site.name)[0]}</b>}
  </span>;
}
export function SiteCard({ site }: { site: Site }) {
  const { locale, t } = useLanguage();
  const visit = interpolate(t.newWindow, { name: site.name });
  const details = t.details + " · " + site.name;
  return <article className="site-card">
    <div className="card-top"><Link href={localPath(locale, "/site/" + site.slug)} className="card-id" title={details}>
      <Logo site={site} title={details}/><div><h3><bdi>{site.name}</bdi></h3><span className="domain" dir="ltr">{domain(site.url)}</span></div>
    </Link><SaveButton id={site.slug} name={site.name}/></div>
    {site.description && <p className="card-copy" lang={site.untranslated ? "" : undefined} dir={site.untranslated ? "auto" : undefined}>{site.description}</p>}
    <div className="card-foot"><div className="tags">
      {site.rank && <span className="rank-tag" title={t.rank}><bdi>#{site.rank.toLocaleString(locale)}</bdi></span>}
      {site.archived && <span className="archive-tag">{t.archived}</span>}
      {site.categories.slice(0, 2).map((slug) => <Link key={slug} href={localPath(locale, "/category/" + slug)} title={categoryTitle(t, slug)}>{t.names[slug]}</Link>)}
      {site.collection === "fmhy" && <Link href={localPath(locale, "/collection/fmhy")} aria-label={t.fmhy} title={t.fmhy}>FMHY</Link>}
    </div><a href={site.url} className="visit" target="_blank" rel="noopener noreferrer" aria-label={visit} title={visit}><Icon name="external" size={16}/></a></div>
  </article>;
}
function CategoryLinks({ active }: { active: string }) {
  const { locale, t } = useLanguage();
  const filters = [{ slug: "all", name: t.all, title: t.browseAll, icon: "grid", path: "/#directory" },
    { slug: "fmhy", name: t.fmhy, title: t.fmhy, icon: "layers", path: "/collection/fmhy" },
    ...categories.map((c) => ({ ...c, name: t.names[c.slug], title: categoryTitle(t, c.slug), path: "/category/" + c.slug }))];
  return <nav className="filters" aria-label={t.categoriesLabel}>{filters.map((c) =>
    <Link key={c.slug} href={localPath(locale, c.path)} title={c.title}
      className={"filter " + (c.slug === active ? "selected" : "")} aria-current={c.slug === active ? "page" : undefined}>
      <Icon name={c.icon} size={15}/>{c.name}</Link>)}</nav>;
}
export function Directory({ items, active = "all", heading, showFilters = true, saved = false }: {
  items: Site[]; active?: string; heading: string; showFilters?: boolean; saved?: boolean;
}) {
  const { locale, t } = useLanguage();
  const [sort, setSort] = useState("recommended");
  const { ids, ready } = useLibrary();
  let view = saved ? items.filter((s) => ids.includes(s.slug)) : items;
  if (sort === "alphabet") {
    const byName = new Intl.Collator(languages[locale].tag);
    view = [...view].sort((a, b) => byName.compare(a.name, b.name));
  }
  return <section className="directory" id="directory" aria-labelledby="directory-title">
    <div className="section-head"><div className="section-heading"><h2 id="directory-title">{heading}</h2>
      <span className="count">{saved && !ready ? "…" : view.length.toLocaleString(locale)}</span></div>
      <label className="sort"><Icon name="sort" size={16}/>
        <select aria-label={t.sort} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="recommended">{t.recommended}</option><option value="alphabet">{t.alphabet}</option>
        </select><Icon name="down" size={12}/></label>
    </div>
    {showFilters && <CategoryLinks active={active}/>}
    {view.length > 0 ? <div className="card-grid">{view.map((s) => <SiteCard key={s.slug} site={s}/>)}</div> :
      <div className="empty"><Icon name={saved ? "bookmark" : "search"} size={34}/>
        <h3>{saved && !ready ? t.loading : saved ? t.emptySaved : t.noResults}</h3>
        <p>{saved ? t.emptySavedHint : t.noResultsHint}</p>
        <Link href={localPath(locale, "/#directory")} className="primary" title={t.browseAll}>{t.browseAll}<Icon name="arrow" size={15}/></Link>
      </div>}
  </section>;
}
