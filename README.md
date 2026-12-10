# FlickAtlas 观影地图

使用 Next.js App Router 和 TypeScript 构建的多语言流媒体导航站。首页、分类页和站点详情页按请求进行服务端渲染。Logo、站点截图与字体随项目提供。

2026 年 12 月 11 日核对 BestFreeStreaming 的影视榜和六个分类页，共 132 个独立站点。另从 FMHY 影视目录收录 8 个免费站点，合计 140 个当前条目。首页的「补充收录」入口可单独浏览这 8 站。跨分类站点共用详情页。历史区另保留 MoviePal 和 Movi47 两个条目。

## 本地运行

需要 Node.js 20.9 或更高版本。在项目目录执行以下命令，打开终端显示的地址。

```sh
npm ci
npm run dev
```

## 发布

默认正式地址为 `https://freemoviewebsites.club`。如需更换域名，请在构建前设置 `SITE_URL`，并在运行时使用相同的值。页面的 canonical、hreflang、社交分享、JSON-LD、robots.txt 和 sitemap.xml 共用这个地址。简体中文沿用现有 URL，也是 `x-default`。英文、法文、阿拉伯文、印地文、印尼文、俄文、西班牙文、葡萄牙文和菲律宾文分别使用 `/en`、`/fr`、`/ar`、`/hi`、`/id`、`/ru`、`/es`、`/pt`、`/fil` 前缀。页头切换语言时保留当前路径、查询参数和锚点。

```sh
npm run build
npm start
```

使用支持 Next.js SSR 的 Node 服务或 Vercel 部署。首页、分类页、站点页都提供独立 URL。搜索与私人收藏页使用 noindex。

Vercel 的 Production 和 Preview 使用 `npm run build:vercel`。在项目环境变量中配置 `.env.example` 中的四个 `R2_*` 变量，两项密钥使用仅限 `selffree` 桶的对象读写凭据。Vercel 提供的 `VERCEL_URL` 用于区分每一次部署。

构建将 `public/` 和 `.next/static/` 上传到独立桶 `selffree` 的 `ssr-moviesnav/<VERCEL_URL>/`，上传失败会中止发布。页面使用 `https://r2static.cc/selffree/ssr-moviesnav/<VERCEL_URL>/` 加载图片、字体、CSS 和 JavaScript。旧部署继续使用各自的目录，可直接回滚。

Cloudflare Worker 的源码和路由在 `cloudflare/`。需要更新 Worker 时，在已授权的 Cloudflare 环境执行 `npx wrangler deploy --config cloudflare/wrangler.jsonc`。本地开发和普通 `npm run build` 可直接使用本地资源。

## 更新站点介绍

`data/sites.json` 维护站点通用名称、入口网址、分类、本地 Logo、预览图、影视榜排名与历史状态。品牌名优先采用官网在对应语言页面明确使用的写法。将核实的名称和页面地址按站点 slug 和语言记入 `data/brand-names.json`，搜索支持通用名和已核实的别名。缺少本地品牌名时沿用通用名。例如 FLIXER 的法语和阿拉伯语页面使用同一拼写。[法语官网](https://flixer.gd/fr) · [阿拉伯语官网](https://flixer.gd/ar)

界面文案位于 `data/locales/`。目录卡片和榜单预览的本地化摘要位于 `data/summaries/`，以 slug 与站点对应。英文文件保存翻译时使用的英文原文。来源描述发生变化时，页面先显示新原文。更新各语言摘要并同步英文文件后，页面即会显示新译文。未采集到描述的条目省略摘要。详情页保留 `data/metadata.json` 中的完整原始标题、描述、来源 URL 和采集时间。

```sh
npm run refresh:metadata
npm run build
```

抓取器一次最多访问五个站点，优先读取 meta description，其次查找 Open Graph 与 Twitter 描述。超时、错误响应、验证页面或缺失字段会保留上次有效数据，并在终端输出原因。更新生产站点时，重新构建并重启服务。访问导航页面时无需等待第三方站点。

收藏保存在当前浏览器的 localStorage 中。媒体目录与可播放地区由各提供方维护。

## 数据与素材来源

主目录的站点、分类、影视榜排名、广告体验记录、favicon 和截图来自 [BestFreeStreaming](https://www.bestfreestreaming.org/)。

补充站点来自 [FMHY 影视目录](https://fmhy.net/video)。每个补充条目的 `listing` 记录原收录栏目，`previewSourceUrl` 记录截图所在的官网页面。Logo 和首页截图取自各站官网。各站首页的原始标题、描述和采集时间保存在本地快照。

DM Sans 使用 SIL Open Font License，许可证随 @fontsource-variable/dm-sans 包提供。
