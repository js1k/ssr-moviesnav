import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Directory } from "@/components/Directory";
import { categories, sites } from "@/lib/catalog";
import { DirectorySchema, pageMeta } from "@/lib/seo";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
async function categoryFor(params: Props["params"]) {
  const { slug } = await params;
  return categories.find((c) => c.slug === slug) || notFound();
}
export async function generateMetadata({ params }: Props) {
  const c = await categoryFor(params);
  return pageMeta(c.name + "站点导航 · FrameAtlas 幕集", c.description, "/category/" + c.slug);
}
export default async function Category({ params }: Props) {
  const c = await categoryFor(params);
  const items = sites.filter((s) => s.categories.includes(c.slug));
  return <><Breadcrumb here={c.name}/><div className="page-intro"><h1>{c.name}站点导航</h1><p>{c.description}</p></div><Directory active={c.slug} items={items} heading="分类站点"/><DirectorySchema items={items} name={c.name + "站点"} path={"/category/" + c.slug}/></>;
}
