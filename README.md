# FlickAtlas 观影地图

使用 Next.js App Router 和 TypeScript 构建的多语言流媒体导航站。首页、分类页和站点详情页按请求进行服务端渲染。Logo、站点截图与字体随项目提供。

2026 年 12 月 16 日复核了原目录的 781 条记录，保留 28 个提供免费电影、剧集或动画正片入口的站点。每条记录都提供核对过的作品链接和核验方式。跨分类条目共用详情页。

## 本地运行

需要 Node.js 20.9 或更高版本。在项目目录执行以下命令，打开终端显示的地址。

```sh
npm ci
npm run dev
```

## 发布

默认正式地址为 `https://freemoviewebsites.club`。如需更换域名，请在构建前设置 `SITE_URL`，并在运行时使用相同的值。页面的 canonical、hreflang、社交分享、JSON-LD、robots.txt 和 sitemap.xml 共用这个地址。英文为默认语言，首页在 `/`，内页直接使用 `/category/movies` 等路径，`x-default` 指向对应英文页。旧的 `/en` 及其内页永久重定向至对应英文页。简体中文、法文、阿拉伯文、印地文、印尼文、俄文、西班牙文、葡萄牙文和菲律宾文分别使用 `/zh`、`/fr`、`/ar`、`/hi`、`/id`、`/ru`、`/es`、`/pt`、`/fil` 前缀。页头切换语言时保留当前路径、查询参数和锚点。

```sh
npm run build
npm start
```

使用支持 Next.js SSR 的 Node 服务或 Vercel 部署。首页、分类页、站点页都提供独立 URL。搜索与私人收藏页使用 noindex。

Vercel 的 Production 和 Preview 使用 `npm run build:vercel`。在项目环境变量中配置 `.env.example` 中的四个 `R2_*` 变量，两项密钥使用仅限 `selffree` 桶的对象读写凭据。Vercel 提供的 `VERCEL_URL` 用于区分每一次部署。

构建将 `public/` 和 `.next/static/` 上传到独立桶 `selffree` 的 `ssr-moviesnav/<VERCEL_URL>/`，上传失败会中止发布。页面使用 `https://r2static.cc/selffree/ssr-moviesnav/<VERCEL_URL>/` 加载图片、字体、CSS 和 JavaScript。旧部署继续使用各自的目录，可直接回滚。

Cloudflare Worker 的源码和路由在 `cloudflare/`。需要更新 Worker 时，在已授权的 Cloudflare 环境执行 `npx wrangler deploy --config cloudflare/wrangler.jsonc`。本地开发和普通 `npm run build` 可直接使用本地资源。

## 站点收录与元信息

在 `data/sites.json` 维护站名、公开入口和分类。收录前应核对一部具体电影或一集节目，将片名、观影页、核对时间和证据类型写入 `example`。四种类型对应实际观察到起播（`played`）、核对完整媒体文件或播放清单（`media`）、核对正片的嵌入播放器和发布者（`embed`）、发行方列明免费正片及观看入口（`provider`）。部分服务有广告、注册或地区条件，可写入 `accessNotes`。

`data/metadata.json` 保存入口网页的标题、真实 `<meta name="description">`、来源 URL 和采集时间。目录卡片、详情页、HTML、Open Graph、Twitter 与 WebPage JSON-LD 共用这段原文，所有语言均保留原文。来源标签为空或缺失时，页面省略对应描述。界面文案在 `data/locales/`，核实的品牌译名及其来源在 `data/brand-names.json`。

详情配图来自已核片目或站点入口的 Open Graph 或 Twitter 图片标签，连同页面、标签、图片地址和实际尺寸保存。本站在构建时发布已解码并转换为 WebP 的原站配图。缺少原站配图时可以显示有来源的站点截图。

```sh
npm run refresh:metadata
node --test scripts/metadata.test.mjs
npm run build
```

更新命令并发访问最多五个站点。原站成功返回有效 HTML 后，同步页面现有的描述标签；遇到超时、验证页或未经核对的跨站跳转时，记录错误，保留同一入口已取得的快照。提交更新后的数据和图片并部署，页面请求直接读取本地快照。

收藏保存在当前浏览器的 localStorage 中。片库与地区可用性由各服务维护。

## 发现来源与素材

各条目的 `listing` 记录发现来源，包括 BestFreeStreaming、FMHY 及其他公开目录。示例作品链接与发现来源分别记录。历史目录提供的标志与站点截图保留来源归属，原站元信息配图可通过图注追溯至发布网页。

DM Sans 使用 SIL Open Font License，许可证随 @fontsource-variable/dm-sans 包提供。
