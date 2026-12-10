import { Spotlight } from "@/components/Spotlight";
import { Directory } from "@/components/Directory";
import { sites } from "@/lib/catalog";
import { absolute, DirectorySchema, JsonLd, pageMeta, siteDescription } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMeta("FrameAtlas 幕集 · 电影与流媒体导航", siteDescription, "/");
export default function Home() {
  return <><h1 className="sr">FrameAtlas 幕集 · 电影与流媒体站点导航</h1><Spotlight/><Directory items={sites}/>
    <DirectorySchema items={sites} name="电影与流媒体站点导航" path="/"/>
    <JsonLd data={{ "@context": "https://schema.org", "@type": "WebSite", name: "FrameAtlas 幕集", url: absolute("/"), inLanguage: "zh-CN" }}/>
  </>;
}
