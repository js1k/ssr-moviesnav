import Link from "next/link";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Directory } from "@/components/Directory";
import { Icon } from "@/components/Icon";
import { getSites } from "@/lib/catalog";
import { getLanguage } from "@/lib/dictionaries";
import { localPath } from "@/lib/i18n";
import { DirectorySchema, pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
const path = "/collection/fmhy";
export async function generateMetadata() {
  const language = await getLanguage();
  return pageMeta(language, language.t.fmhyTitle, language.t.fmhyDescription, path);
}
export default async function FmhyCollection() {
  const { locale, t } = await getLanguage();
  const items = getSites(locale).filter((site) => !site.archived && site.listing?.name === "FMHY");
  return <>
    <Breadcrumb here={t.fmhy} path={path}/>
    <div className="page-intro"><h1>{t.fmhyTitle}</h1><p>{t.fmhyDescription}</p>
      <Link className="directory-link" href={localPath(locale, "/category/movies")} title={t.descriptions.movies}>
        {t.moviesTitle}<Icon name="arrow" size={15}/>
      </Link>
    </div>
    <Directory items={items} active="fmhy" heading={t.categorySites}/>
    <DirectorySchema locale={locale} items={items} name={t.fmhyTitle} description={t.fmhyDescription} path={path}/>
  </>;
}
