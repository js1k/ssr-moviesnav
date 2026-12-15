import { readFile, writeFile, rename, rm } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { capturePoster, readBytes } from "./poster.mjs";
import { parseHomepage, sameSite } from "./metadata.mjs";

const dataDir = new URL("../data/", import.meta.url);
const file = new URL("metadata.json", dataDir);
const sites = JSON.parse(await readFile(new URL("sites.json", dataDir), "utf8"));
const records = JSON.parse(await readFile(file, "utf8"));
const pending = [...sites];
const listed = new Set(sites.map((site) => site.slug));
for (const slug of Object.keys(records)) if (!listed.has(slug)) delete records[slug];
let updated = 0;
let retained = 0;
const headers = { "User-Agent": "FlickAtlas/1.0", Accept: "text/html", "Accept-Language": "en,zh;q=0.8" };

const posterDirectory = fileURLToPath(new URL("../public/posters/", import.meta.url));

async function readPage(url) {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(25000) });
  const type = response.headers.get("content-type") || "";
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  if (!sameSite(url, response.url)) throw new Error("入口跳转至未经核对的其他站点");
  if (!/text\/html|application\/xhtml\+xml/i.test(type)) throw new Error("返回内容不是 HTML");
  const bytes = await readBytes(response, 8_000_000);
  if (!bytes.length) throw new Error("返回的 HTML 为空");
  return { ...parseHomepage(bytes, type, response.url), sourceUrl: response.url };
}

async function refresh() {
  while (pending.length) {
    const site = pending.shift();
    const saved = records[site.slug];
    const previous = saved?.entryUrl === site.url ? saved : undefined;
    const checkedAt = new Date().toISOString();
    try {
      const { images, ...parsed } = await readPage(site.url);
      let poster;
      if (site.example?.url) {
        try {
          const example = await readPage(site.example.url);
          poster = await capturePoster(example.images, example.sourceUrl, posterDirectory, previous?.poster);
        } catch {
          if (previous?.poster?.pageUrl === site.example.url) poster = previous.poster;
        }
      }
      poster ??= await capturePoster(images, parsed.sourceUrl, posterDirectory, previous?.poster);
      records[site.slug] = { ...parsed, entryUrl: site.url, poster, fetchedAt: checkedAt, checkedAt, issue: "" };
      updated++;
    } catch (error) {
      records[site.slug] = { title: "", description: "", titleSource: "", descriptionSource: "", entryUrl: site.url, sourceUrl: "", fetchedAt: "", ...previous, checkedAt, issue: error.message };
      retained++;
      console.warn(`${site.name} · ${error.message}`);
    }
  }
}
await Promise.all(Array.from({ length: 5 }, refresh));
const temp = new URL(`metadata.${randomUUID()}.tmp`, dataDir);
try {
  await writeFile(temp, JSON.stringify(records, null, 2) + "\n");
  await rename(temp, file);
} finally {
  await rm(temp, { force: true });
}
console.log(`更新 ${updated} 个站点，${retained} 个站点已记录本次抓取问题。`);
if (retained) process.exitCode = 1;
