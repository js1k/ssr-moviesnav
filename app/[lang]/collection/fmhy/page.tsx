import { Breadcrumb } from "@/components/Breadcrumb";
import { Directory } from "@/components/Directory";
import { getSites } from "@/lib/catalog";
import { getLanguage } from "@/lib/dictionaries";
import { DirectorySchema, pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
const path = "/collection/fmhy";
export async function generateMetadata() {
  const language = await getLanguage();
  return pageMeta(language, language.t.fmhy, language.t.fmhyDescription, path);
}
export default async function FmhyCollection() {
  const { locale, t } = await getLanguage();
  const items = getSites(locale).filter((site) => !site.archived && site.listing?.name === "FMHY");
  return <>
    <Breadcrumb here={t.fmhy} path={path}/>
    <div className="page-intro"><h1>{t.fmhy}</h1><p>{t.fmhyDescription}</p></div>
    <Directory items={items} active="fmhy" heading={t.categorySites}/>
    <DirectorySchema locale={locale} items={items} name={t.fmhy} description={t.fmhyDescription} path={path}/>
  </>;
}
