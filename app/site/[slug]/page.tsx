import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Logo, SiteCard } from "@/components/Directory";
import { Icon } from "@/components/Icon";
import { SaveButton } from "@/components/Library";
import { categories, domain, metadataBySite, sites } from "@/lib/catalog";
import { absolute, JsonLd, pageMeta } from "@/lib/seo";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
async function getSite(params: Props["params"]) {
  const { slug } = await params;
  return sites.find((s) => s.slug === slug) || notFound();
}
export async function generateMetadata({ params }: Props) {
  const site = await getSite(params);
  const { title, description } = metadataBySite[site.slug];
  return pageMeta(title + " · FrameAtlas 幕集", description, "/site/" + site.slug);
}
export default async function SiteDetail({ params }: Props) {
  const site = await getSite(params);
  const meta = metadataBySite[site.slug];
  const parent = categories.find((c) => c.slug === site.categories[0])!;
  const similar = sites.filter((s) => s.slug !== site.slug && s.categories.includes(parent.slug)).slice(0, 3);
  const date = new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Shanghai" }).format(new Date(meta.fetchedAt));
  return <><Breadcrumb here={site.name} parent={{ name: parent.name, href: "/category/" + parent.slug }}/>
    <article className="detail"><div className="detail-top"><Logo site={site} size={72}/><div><span className="domain">{domain(site.url)}</span><h1>{site.name}</h1></div></div>
      <div className="tags">{site.categories.map((slug) => <Link key={slug} href={"/category/" + slug}>{categories.find((c) => c.slug === slug)?.name}</Link>)}</div>
      <p className="intro-copy">{site.intro}</p>
      <div className="detail-actions"><a className="primary" href={site.url} target="_blank" rel="noopener noreferrer">访问站点<Icon name="external" size={16}/></a><SaveButton label id={site.slug} name={site.name}/></div>
      <section className="original"><h2>首页原文</h2><h3 dir="auto">{meta.title}</h3><p dir="auto">{meta.description}</p>
        <div className="source"><a href={meta.sourceUrl} target="_blank" rel="noopener noreferrer"><Icon name="link" size={14}/>来源首页<Icon name="external" size={12}/></a><span>采集于 <time dateTime={meta.fetchedAt}>{date}</time></span></div>
      </section>
    </article>
    {similar.length > 0 && <section className="related"><h2>同类站点</h2><div className="card-grid">{similar.map((s) => <SiteCard key={s.slug} site={s}/>)}</div></section>}
    <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", name: meta.title, description: meta.description, url: absolute("/site/" + site.slug), dateModified: meta.fetchedAt, about: { "@type": "WebSite", name: site.name, url: site.url, image: absolute(site.logo) } }}/>
    <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["发现","/"],[parent.name,"/category/"+parent.slug],[site.name,"/site/"+site.slug]].map(([name,url],i) => ({ "@type": "ListItem", position: i+1, name, item: absolute(url) })) }}/>
  </>;
}
