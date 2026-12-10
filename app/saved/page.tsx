import { Breadcrumb } from "@/components/Breadcrumb";
import { Directory } from "@/components/Directory";
import { sites } from "@/lib/catalog";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta("我的收藏夹 · FrameAtlas 幕集","收藏在此浏览器中的流媒体站点。","/saved",false);
export default function Saved() {
  return <><Breadcrumb here="收藏夹"/><div className="page-intro"><h1>我的收藏夹</h1><p>保存在当前浏览器的站点，随时回来继续探索。</p></div><Directory items={sites} heading="已收藏站点" showFilters={false} saved/></>;
}
