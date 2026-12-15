import { Breadcrumb } from "@/components/Breadcrumb";
import { Directory } from "@/components/Directory";
import { getSites } from "@/lib/catalog";
import { getLanguage } from "@/lib/dictionaries";
import { pageMeta } from "@/lib/seo";

export async function generateMetadata() {
  const language = await getLanguage();
  return pageMeta(language, language.t.savedTitle, language.t.savedDescription, "/saved", { index: false });
}
export default async function Saved() {
  const { locale, t } = await getLanguage();
  return <><Breadcrumb here={t.saved}/><div className="page-intro"><h1>{t.savedTitle}</h1>
    <p>{t.savedDescription}</p></div><Directory items={getSites(locale)} heading={t.savedSites} showFilters={false} saved/></>;
}
