import Link from "next/link";
import { Spotlight } from "@/components/Spotlight";
import { Directory, SiteCard } from "@/components/Directory";
import { Icon } from "@/components/Icon";
import { getSites, referenceUrl } from "@/lib/catalog";
import { getLanguage } from "@/lib/dictionaries";
import { languages, localPath } from "@/lib/i18n";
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
  return <>
    <h1 className="sr">{t.brand} · {t.homeTitle}</h1>
    <Spotlight items={current.filter((s) => s.rank !== null).slice(0, 3)}/>
    <Directory items={current} heading={t.all}/>
    {archive.length > 0 && <section className="related archive"><h2>{t.archiveTitle}</h2>
      <p>{before}<a href={referenceUrl} rel="noopener noreferrer" target="_blank">BestFreeStreaming</a>{after}</p>
      <div className="card-grid">{archive.map((site) => <SiteCard key={site.slug} site={site}/>)}</div>
    </section>}
    <section id="viewing-guide" className="home-guide" aria-labelledby="guide-title">
      <h2 id="guide-title">{t.homeGuide.title}</h2>
      <p>{t.homeGuide.intro}</p>
      <div className="guide-columns">
        <div>
          <h3>{t.homeGuide.collectionTitle}</h3>
          <p>{t.homeGuide.collectionText}</p>
          <Link href={localPath(locale, "/collection/fmhy")}>{t.fmhy}<Icon name="arrow" size={15}/></Link>
        </div>
        <div>
          <h3>{t.homeGuide.bookmarkTitle}</h3>
          <p>{t.homeGuide.bookmarkText}</p>
          <Link href={localPath(locale, "/saved")}>{t.savedTitle}<Icon name="arrow" size={15}/></Link>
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
