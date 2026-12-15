import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Logo, SiteCard } from "@/components/Directory";
import { Icon } from "@/components/Icon";
import { SaveButton } from "@/components/Library";
import { categoryTitle, domain } from "@/lib/categories";
import { getSites, metadataBySite, referenceUrl } from "@/lib/catalog";
import { assetUrl } from "@/lib/assets";
import { getLanguage } from "@/lib/dictionaries";
import { interpolate, languages, localPath, type Messages } from "@/lib/i18n";
import { absolute, JsonLd, pageMeta, pageSchema } from "@/lib/seo";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
async function getDetail(params: Props["params"]) {
  const { slug } = await params;
  const language = await getLanguage();
  const site = getSites(language.locale).find((entry) => entry.slug === slug) || notFound();
  const title = site.name + " · " + (site.archived ? language.t.archived : language.t.details);
  const description = site.description || undefined;
  return { language, site, title, description, path: "/site/" + slug };
}
function captureIssue(issue: string | undefined, t: Messages) {
  if (!issue || /^HTTP \d{3}$/.test(issue)) return issue;
  if (issue.includes("验证")) return t.capture.challenge;
  if (issue.includes("字段") || issue.includes("标题") || issue.includes("HTML")) return t.capture.empty;
  return t.capture.connection;
}
export async function generateMetadata({ params }: Props) {
  const { language, site, title, description, path } = await getDetail(params);
  const poster = metadataBySite[site.slug]?.poster;
  const image = poster && { url: absolute(assetUrl(poster.path)), width: poster.width, height: poster.height, type: "image/webp", alt: language.t.siteImage + " · " + site.name };
  return pageMeta(language, title, description, path, { image });
}
export default async function SiteDetail({ params }: Props) {
  const { language: { locale, t }, site, title, description, path } = await getDetail(params);
  const meta = metadataBySite[site.slug];
  const parent = site.categories[0];
  const similar = getSites(locale).filter((s) => !s.archived && s.slug !== site.slug && s.categories.includes(parent)).slice(0, 3);
  const stamp = meta?.fetchedAt || meta?.checkedAt;
  const poster = meta?.poster;
  const image = poster ? assetUrl(poster.path) : site.preview;
  const preview = (poster ? t.siteImage : t.preview) + " · " + site.name;
  const openPreview = interpolate(t.newWindow, { name: preview });
  const previewSource = poster || site.previewSourceUrl ? site.name : "BestFreeStreaming";
  const check = site.example?.check;
  const playbackCheck = check && Object.hasOwn(t.playbackChecks, check) ? t.playbackChecks[check as keyof typeof t.playbackChecks] : undefined;
  const note = t.ad[site.adScore as keyof typeof t.ad];
  const dateFormat = new Intl.DateTimeFormat(languages[locale].tag, { dateStyle: "long", timeZone: "Asia/Shanghai" });
  return <><Breadcrumb here={site.name} path={path} parent={{ name: t.names[parent], href: "/category/" + parent, title: categoryTitle(t, parent) }}/>
    <article className="detail">
      <div className={image ? "detail-columns" : undefined}>
        <div>
          <div className="detail-top"><Logo site={site} size={64}/><div><span className="domain" dir="ltr">{domain(site.url)}</span><h1><bdi>{site.name}</bdi></h1></div></div>
          <div className="tags">{site.rank && <span className="rank-tag">{t.rank} <bdi>#{site.rank.toLocaleString(locale)}</bdi></span>}
            {site.archived && <span className="archive-tag">{t.archived}</span>}
            {site.categories.map((slug) => <Link key={slug} href={localPath(locale, "/category/" + slug)} title={categoryTitle(t, slug)}>{t.names[slug]}</Link>)}</div>
          <section className="original"><h2>{t.original}</h2>
            {meta?.title && <h3 lang="" dir="auto">{meta.title}</h3>}
            {site.description && <p lang="" dir="auto">{site.description}</p>}
            {(!meta?.title || !site.description) && <p className="capture-status" data-nosnippet="">
              {!meta?.title && !site.description ? t.missingBoth : !meta?.title ? t.missingTitle : t.missingDescription} {captureIssue(meta?.issue, t)}
            </p>}
            <div className="source">
              {site.listing && <a href={site.listing.url} target="_blank" rel="noopener noreferrer" title={interpolate(t.newWindow, { name: site.listing.name })}>{t.listedIn} · {site.listing.name}<Icon name="external" size={12}/></a>}
              <a href={meta?.sourceUrl || site.url} target="_blank" rel="noopener noreferrer" title={t.source + " · " + site.name}><Icon name="link" size={14}/>{t.source}<Icon name="external" size={12}/></a>
              {site.brandSourceUrl && <a href={site.brandSourceUrl} target="_blank" rel="noopener noreferrer" title={t.brandSource + " · " + site.name}>{t.brandSource}<Icon name="external" size={12}/></a>}
              {stamp && <span>{meta?.fetchedAt ? t.captured : t.attempted} <time dateTime={stamp}>{dateFormat.format(new Date(stamp))}</time></span>}
            </div>
          </section>
          <div className="detail-actions"><a className="primary" href={site.url} target="_blank" rel="noopener noreferrer" title={interpolate(t.newWindow, { name: site.name })}>{t.visit}<Icon name="external" size={16}/></a><SaveButton label id={site.slug} name={site.name}/></div>
          {site.example && <div className="source sample">
            <a href={site.example.url} target="_blank" rel="noopener noreferrer">{t.exampleTitle} · <bdi>{site.example.name}</bdi><Icon name="external" size={12}/></a>
            {playbackCheck && <span>{playbackCheck} · <time dateTime={site.example.checkedAt}>{dateFormat.format(new Date(site.example.checkedAt))}</time></span>}
          </div>}
          {site.accessNote && site.accessNote !== site.description && <p className="ad-note" data-nosnippet="">{site.accessNote}</p>}
          {note && <p className="ad-note">{note}</p>}
        </div>
        {image && <figure className={poster ? "detail-preview meta-image" : "detail-preview"}><a href={image} target="_blank" rel="noopener noreferrer" title={openPreview}>
          <img src={image} width={poster?.width ?? 600} height={poster?.height ?? 500} alt={preview} title={openPreview}/></a>
          <figcaption>{poster ? t.siteImage : t.preview} · <a href={poster?.pageUrl || site.previewSourceUrl || referenceUrl} target="_blank" rel="noopener noreferrer" title={t.source + " · " + previewSource}>{poster ? site.name : previewSource}</a></figcaption></figure>}
      </div>
    </article>
    {!!similar.length && <section className="related">
      <div className="section-head"><h2>{t.related}</h2>
        {parent === "movies" && <Link className="directory-link" href={localPath(locale, "/category/movies")} title={t.descriptions.movies}>
          {t.moviesTitle}<Icon name="arrow" size={15}/>
        </Link>}
      </div>
      <div className="card-grid">{similar.map((s) => <SiteCard key={s.slug} site={s}/>)}</div>
    </section>}
    <JsonLd data={{
      ...pageSchema(locale, path, title, description), "@type": "WebPage", dateModified: meta?.fetchedAt || undefined,
      mainEntity: { "@type": "WebSite", name: site.name, url: site.url, image: image ? absolute(image) : undefined },
    }}/>
  </>;
}
