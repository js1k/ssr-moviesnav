import Link from "next/link";
import { Spotlight } from "@/components/Spotlight";
import { Directory, SiteCard } from "@/components/Directory";
import { Icon } from "@/components/Icon";
import { getSites, rankingsCheckedOn, referenceUrl } from "@/lib/catalog";
import { getLanguage } from "@/lib/dictionaries";
import { interpolate, languages, localPath } from "@/lib/i18n";
import { absolute, DirectorySchema, JsonLd, pageMeta, siteName, websiteId } from "@/lib/seo";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const language = await getLanguage();
  return pageMeta(language, language.t.homeTitle, language.t.homeDescription, "/");
}
export default async function Home() {
  const { locale, t } = await getLanguage();
  const sites = getSites(locale);
  const current = sites.filter((s) => !s.archived);
  const archive = sites.filter((s) => s.archived);
  const [before, after] = t.archiveNote.split("{source}");
  const guide = t.homeGuide;
  const [beforeSource, afterSource] = guide.sourcesText.split("{source}");
  const tag = languages[locale].tag;
  const withAdNotes = current.filter((site) => site.adScore && Object.hasOwn(t.ad, site.adScore)).length;
  const checkedDate = new Intl.DateTimeFormat(tag, { dateStyle: "long", timeZone: "UTC" }).format(new Date(rankingsCheckedOn));
  return <>
    <header className="home-intro">
      <h1>{t.homeTitle}</h1>
      <p>{interpolate(guide.overview, { count: current.length.toLocaleString(tag) })}</p>
      <div className="guide-meta">
        <span>{guide.rankingsChecked} <time dateTime={rankingsCheckedOn}>{checkedDate}</time></span>
        <Link href={localPath(locale, "/category/movies")} title={t.descriptions.movies}>{t.moviesTitle}</Link>
        <a href="#listing-guide">{guide.aboutListings}</a>
      </div>
    </header>
    <Spotlight items={current.filter((s) => s.rank !== null).slice(0, 3)}/>
    <Directory items={current} heading={t.all}/>
    {archive.length > 0 && <section className="related archive"><h2>{t.archiveTitle}</h2>
      <p>{before}<a href={referenceUrl} rel="noopener noreferrer" target="_blank" title={t.listedIn + " · BestFreeStreaming"}>BestFreeStreaming</a>{after}</p>
      <div className="card-grid">{archive.map((site) => <SiteCard key={site.slug} site={site}/>)}</div>
    </section>}
    <section id="viewing-guide" className="home-guide" aria-labelledby="guide-title">
      <h2 id="guide-title">{guide.title}</h2>
      <p>{guide.intro}</p>
      <div className="guide-columns">
        <div>
          <h3 id="listing-guide">{guide.sourcesTitle}</h3>
          <p>{beforeSource}<a href={referenceUrl} target="_blank" rel="noopener noreferrer" title={interpolate(t.newWindow, { name: "BestFreeStreaming" })}>BestFreeStreaming</a>{afterSource}</p>
        </div>
        <div>
          <h3>{guide.adsTitle}</h3>
          <p>{interpolate(guide.adsText, { count: withAdNotes.toLocaleString(tag) })}</p>
        </div>
        <div>
          <h3>{guide.collectionTitle}</h3>
          <p>{guide.collectionText}</p>
          <Link href={localPath(locale, "/collection/fmhy")} title={t.fmhy}>{t.fmhyTitle}<Icon name="arrow" size={15}/></Link>
        </div>
        <div>
          <h3>{guide.bookmarkTitle}</h3>
          <p>{guide.bookmarkText}</p>
          <Link href={localPath(locale, "/saved")} title={t.savedDescription}>{t.savedTitle}<Icon name="arrow" size={15}/></Link>
        </div>
      </div>
    </section>
    <DirectorySchema locale={locale} items={current} name={t.homeTitle} description={t.homeDescription} path="/"/>
    <JsonLd data={{
      "@context": "https://schema.org", "@type": "WebSite", "@id": websiteId(locale),
      name: siteName, alternateName: locale === "zh" ? "观影地图" : undefined,
      url: absolute(localPath(locale)), inLanguage: languages[locale].tag, description: t.homeDescription,
    }}/>
  </>;
}
