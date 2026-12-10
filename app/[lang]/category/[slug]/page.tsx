import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Directory } from "@/components/Directory";
import { categories } from "@/lib/categories";
import { getSites } from "@/lib/catalog";
import { getLanguage } from "@/lib/dictionaries";
import { interpolate } from "@/lib/i18n";
import { DirectorySchema, pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
async function categoryFor(params: Props["params"]) {
  const { slug } = await params;
  const language = await getLanguage();
  const category = categories.find((c) => c.slug === slug) || notFound();
  const name = language.t.names[category.slug];
  return { language, name, slug: category.slug, title: interpolate(language.t.categoryHeading, { category: name }),
    description: language.t.descriptions[category.slug], path: "/category/" + slug };
}
export async function generateMetadata({ params }: Props) {
  const c = await categoryFor(params);
  return pageMeta(c.language, c.title, c.description, c.path);
}
export default async function Category({ params }: Props) {
  const { language, name, slug, title, description, path } = await categoryFor(params);
  const items = getSites(language.locale).filter((site) => !site.archived && site.categories.includes(slug));
  return <><Breadcrumb here={name} path={path}/>
    <div className="page-intro"><h1>{title}</h1><p>{description}</p></div>
    <Directory active={slug} items={items} heading={language.t.categorySites}/>
    <DirectorySchema locale={language.locale} items={items} name={title} description={description} path={path}/>
  </>;
}
