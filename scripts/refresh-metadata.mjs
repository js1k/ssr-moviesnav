import { readFile, writeFile, rename, rm } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { parseHomepage } from "./metadata.mjs";

const dataDir = new URL("../data/", import.meta.url);
const file = new URL("metadata.json", dataDir);
const sites = JSON.parse(await readFile(new URL("sites.json", dataDir), "utf8"));
const records = JSON.parse(await readFile(file, "utf8"));
const pending = [...sites];
let updated = 0;
let retained = 0;
const headers = { "User-Agent": "FlickAtlas/1.0", Accept: "text/html", "Accept-Language": "en,zh;q=0.8" };

async function readManifestDescription(href, homepage) {
  try {
    const url = new URL(href, homepage);
    if (url.origin !== new URL(homepage).origin) return;
    const response = await fetch(url, {
      headers: { ...headers, Accept: "application/manifest+json, application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return;
    const manifest = await response.json();
    const description = typeof manifest?.description === "string" && manifest.description.trim();
    if (description) return { description, descriptionSource: "manifest", descriptionSourceUrl: url.href };
  } catch {
    // A missing or invalid optional manifest should not discard a valid homepage title.
  }
}

async function refresh() {
  while (pending.length) {
    const site = pending.shift();
    const previous = records[site.slug];
    const checkedAt = new Date().toISOString();
    try {
      const response = await fetch(site.metadataUrl || site.url, {
        headers,
        signal: AbortSignal.timeout(25000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const type = response.headers.get("content-type") || "";
      if (!/text\/html|application\/xhtml\+xml/i.test(type)) throw new Error("返回内容不是 HTML");
      const { manifestHref, ...parsed } = parseHomepage(await response.arrayBuffer(), type, site.descriptionSelector);
      if (manifestHref) Object.assign(parsed, await readManifestDescription(manifestHref, response.url));
      if (!parsed.title && !parsed.description) throw new Error("首页未提供可读取的标题和描述");
      if ((!parsed.title && previous?.title) || (!parsed.description && previous?.description)) {
        throw new Error("本次返回的首页字段少于已保存的快照");
      }
      records[site.slug] = { ...parsed, sourceUrl: response.url, fetchedAt: checkedAt, checkedAt, issue: "" };
      updated++;
    } catch (error) {
      records[site.slug] = { title: "", description: "", titleSource: "", descriptionSource: "", sourceUrl: "", fetchedAt: "", ...previous, checkedAt, issue: error.message };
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
