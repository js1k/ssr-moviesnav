import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Header, Brand } from "@/components/Shell";
import { LibraryProvider } from "@/components/Library";
import { origin } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = { metadataBase: new URL(origin), applicationName: "FrameAtlas 幕集" };
export const viewport: Viewport = { themeColor: "#0e1011", colorScheme: "dark" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body><a href="#main" className="skip">跳至内容</a>
    <LibraryProvider><Header/><main id="main" className="wrap main">{children}</main></LibraryProvider>
    <footer className="footer"><div className="wrap footer-row"><Brand/><span>电影与流媒体站点导航</span><nav aria-label="页脚导航"><Link href="/#directory">全部站点</Link><Link href="/saved">收藏夹</Link><a href="/sitemap.xml">站点地图</a></nav></div></footer>
  </body></html>;
}
