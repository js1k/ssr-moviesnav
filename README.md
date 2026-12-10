# FrameAtlas 幕集

使用 Next.js App Router 和 TypeScript 构建的中文流媒体导航站。首页、分类页和站点详情页按请求进行服务端渲染。Logo、精选图和字体随项目提供。

## 本地运行

需要 Node.js 20.9 或更高版本。在项目目录执行以下命令，打开终端显示的地址。

```sh
npm ci
npm run dev
```

## 发布

将 `.env.example` 复制为 `.env.local`，把 `SITE_URL` 设为正式站点的 HTTPS 根地址（例如 `https://media.example.com`），再执行构建。该值用于 canonical、社交分享、JSON-LD、robots.txt 与 sitemap.xml。在 Vercel 也可以直接设置环境变量。

```sh
npm run build
npm start
```

使用支持 Next.js SSR 的 Node 服务或 Vercel 部署。首页、分类页、站点页都提供独立 URL。搜索与私人收藏页使用 noindex。

## 更新站点介绍

`data/sites.json` 维护站点名称、网址、分类、本地 Logo 与中文导览。每个站点的详情页展示抓取到的原始页面标题和描述，并使用它们生成 SEO 标题和 meta description。`data/metadata.json` 记录标题、描述、字段来源、最终来源 URL 与采集时间。

```sh
npm run refresh:metadata
npm run build
```

抓取器一次最多访问四个站点，优先读取 meta description，其次查找 Open Graph 与 Twitter 描述。超时、错误响应、验证页面或缺失字段会保留上次有效数据，并在终端输出原因。更新生产站点时，重新构建并重启服务。访问导航页面时无需等待第三方站点。

收藏保存在当前浏览器的 localStorage 中。媒体目录与可播放地区由各提供方维护。

## 视觉素材

- 《Charge》剧照由 Blender Studio 提供，来源为[影片项目页](https://studio.blender.org/films/charge/)。原作 © Blender Foundation，使用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)；站内作尺寸与明暗适配。
- Premier Padel 宣传图与 Red Bull TV 品牌标志来自 [Red Bull TV](https://www.redbull.com/int-en/discover)。
- 轨道地球照片来自 [Unsplash 图片源](https://images.unsplash.com/photo-1446776811953-b23d57bd21aa)。
- 站点标志使用对应网站的网页图标、官方应用图标，及[参考目录](https://www.bestfreestreaming.org/)收录的各站 favicon。
- DM Sans 使用 SIL Open Font License，许可证随 @fontsource-variable/dm-sans 包提供。
