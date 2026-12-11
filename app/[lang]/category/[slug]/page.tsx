import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Directory } from "@/components/Directory";
import { Icon } from "@/components/Icon";
import { categories, categoryTitle } from "@/lib/categories";
import { getSites } from "@/lib/catalog";
import { getLanguage } from "@/lib/dictionaries";
import { localPath } from "@/lib/i18n";
import { DirectorySchema, pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
async function categoryFor(params: Props["params"]) {
  const { slug } = await params;
  const language = await getLanguage();
  const category = categories.find((c) => c.slug === slug) || notFound();
  const name = language.t.names[category.slug];
  return { language, name, slug: category.slug, title: categoryTitle(language.t, category.slug),
    description: language.t.descriptions[category.slug], path: "/category/" + slug };
}
export async function generateMetadata({ params }: Props) {
  const c = await categoryFor(params);
  return pageMeta(c.language, c.title, c.description, c.path);
}
export default async function Category({ params }: Props) {
  const { language, name, slug, title, description, path } = await categoryFor(params);
  const { locale, t } = language;
  const items = getSites(locale).filter((site) => !site.archived && site.categories.includes(slug));
  return <><Breadcrumb here={name} path={path}/>
    <div className="page-intro"><h1>{title}</h1><p>{description}</p>
      {slug === "movies" && <Link className="directory-link" href={localPath(locale, "/collection/fmhy")} title={t.fmhyDescription}>
        {t.fmhyTitle}<Icon name="arrow" size={15}/>
      </Link>}
    </div>
    <Directory active={slug} items={items} heading={t.categorySites}/>
    {slug === "movies" && <Link className="directory-link" href={localPath(locale, "/#viewing-guide")} title={t.homeGuide.title}>
      {t.homeGuide.title}<Icon name="arrow" size={15}/>
    </Link>}
    <DirectorySchema locale={locale} items={items} name={title} description={description} path={path}/>
  </>;
}
