import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Logo, SiteCard } from "@/components/Directory";
import { Icon } from "@/components/Icon";
import { SaveButton } from "@/components/Library";
import { domain } from "@/lib/categories";
import { getSites, listingDescription, metadataBySite, referenceUrl } from "@/lib/catalog";
import { getLanguage } from "@/lib/dictionaries";
import { languages, localPath, type Messages } from "@/lib/i18n";
import { absolute, JsonLd, pageMeta, pageSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
async function getDetail(params: Props["params"]) {
  const { slug } = await params;
  const language = await getLanguage();
  const site = getSites(language.locale).find((entry) => entry.slug === slug) || notFound();
  const title = site.name + " · " + (site.archived ? language.t.archived : language.t.details);
  const description = site.description && !site.untranslated ? site.name + " · " + site.description : listingDescription(site, language);
  return { language, site, title, description, path: "/site/" + slug };
}
function captureIssue(issue: string | undefined, t: Messages) {
  if (!issue || /^HTTP \d{3}$/.test(issue)) return issue;
  if (issue.includes("验证")) return t.capture.challenge;
  if (issue.includes("字段") || issue.includes("标题") || issue.includes("HTML")) return t.capture.empty;
  return t.capture.connection;
}
export async function generateMetadata({ params }: Props) {
  const { language, title, description, path } = await getDetail(params);
  return pageMeta(language, title, description, path);
}
export default async function SiteDetail({ params }: Props) {
  const { language: { locale, t }, site, title, description, path } = await getDetail(params);
  const meta = metadataBySite[site.slug];
  const parent = site.categories[0];
  const similar = getSites(locale).filter((s) => !s.archived && s.slug !== site.slug && s.categories.includes(parent)).slice(0, 3);
  const stamp = meta?.fetchedAt || meta?.checkedAt;
  const note = t.ad[site.adScore as keyof typeof t.ad];
  const dateFormat = new Intl.DateTimeFormat(languages[locale].tag, { dateStyle: "long", timeZone: "Asia/Shanghai" });
  return <><Breadcrumb here={site.name} path={path} parent={{ name: t.names[parent], href: "/category/" + parent }}/>
    <article className="detail">
      <div className="detail-columns">
        <div>
          <div className="detail-top"><Logo site={site} size={64}/><div><span className="domain" dir="ltr">{domain(site.url)}</span><h1><bdi>{site.name}</bdi></h1></div></div>
          <div className="tags">{site.rank && <span className="rank-tag">{t.rank} <bdi>#{site.rank.toLocaleString(locale)}</bdi></span>}
            {site.archived && <span className="archive-tag">{t.archived}</span>}
            {site.categories.map((slug) => <Link key={slug} href={localPath(locale, "/category/" + slug)}>{t.names[slug]}</Link>)}</div>
          {site.description && site.description !== meta?.description && <p className="intro-copy">{site.description}</p>}
          <div className="detail-actions"><a className="primary" href={site.url} target="_blank" rel="noopener noreferrer">{t.visit}<Icon name="external" size={16}/></a><SaveButton label id={site.slug} name={site.name}/></div>
          {note && <p className="ad-note">{note}</p>}
        </div>
        <figure className="detail-preview"><a href={site.preview} target="_blank" rel="noopener noreferrer">
          <img src={site.preview} width={600} height={500} alt={t.preview + " · " + site.name}/></a>
          <figcaption>{t.preview} · <a href={site.previewSourceUrl || referenceUrl} target="_blank" rel="noopener noreferrer">{site.previewSourceUrl ? site.name : "BestFreeStreaming"}</a></figcaption></figure>
      </div>
      <section className="original"><h2>{t.original}</h2>
        {meta?.title && <h3 lang="" dir="auto">{meta.title}</h3>}
        {meta?.description && <p lang="" dir="auto">{meta.description}</p>}
        {(!meta?.title || !meta.description) && <p className="capture-status">
          {!meta?.title && !meta?.description ? t.missingBoth : !meta?.title ? t.missingTitle : t.missingDescription} {captureIssue(meta?.issue, t)}
        </p>}
        <div className="source">
          {site.listing && <a href={site.listing.url} target="_blank" rel="noopener noreferrer">{t.listedIn} · {site.listing.name}<Icon name="external" size={12}/></a>}
          <a href={meta?.sourceUrl || site.url} target="_blank" rel="noopener noreferrer"><Icon name="link" size={14}/>{t.source}<Icon name="external" size={12}/></a>
          {site.brandSourceUrl && <a href={site.brandSourceUrl} target="_blank" rel="noopener noreferrer">{t.brandSource}<Icon name="external" size={12}/></a>}
          {stamp && <span>{meta?.fetchedAt ? t.captured : t.attempted} <time dateTime={stamp}>{dateFormat.format(new Date(stamp))}</time></span>}
        </div>
      </section>
    </article>
    {!!similar.length && <section className="related"><h2>{t.related}</h2><div className="card-grid">{similar.map((s) => <SiteCard key={s.slug} site={s}/>)}</div></section>}
    <JsonLd data={{
      ...pageSchema(locale, path, title, description), "@type": "WebPage", dateModified: meta?.fetchedAt || undefined,
      mainEntity: { "@type": "WebSite", name: site.name, url: site.url, image: absolute(site.preview) },
    }}/>
  </>;
}
