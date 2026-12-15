import { Breadcrumb } from "@/components/Breadcrumb";
import { Directory } from "@/components/Directory";
import { Icon } from "@/components/Icon";
import { findSites } from "@/lib/catalog";
import { getLanguage } from "@/lib/dictionaries";
import { localPath } from "@/lib/i18n";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const language = await getLanguage();
  return pageMeta(language, language.t.searchTitle, language.t.searchDescription, "/search", { index: false });
}
export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const language = await getLanguage();
  const { locale, t } = language;
  const raw = (await searchParams).q;
  const query = (Array.isArray(raw) ? raw[0] : raw || "").trim().slice(0, 120);
  return <><Breadcrumb here={t.search}/><div className="page-intro"><h1>{t.searchTitle}</h1>
    <form className="page-search" action={localPath(locale, "/search")}><Icon name="search"/>
      <input type="search" name="q" aria-label={t.searchTitle} placeholder={t.searchHint} defaultValue={query} maxLength={120}/>
      <button className="primary">{t.search}</button></form>
    </div><Directory items={findSites(query, language)} heading={query ? t.searchResults : t.all} showFilters={false}/></>;
}
