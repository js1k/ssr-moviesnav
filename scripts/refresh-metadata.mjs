import { readFile, writeFile, rename, rm } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { parseHomepage } from "./metadata.mjs";

const dataDir = new URL("../data/", import.meta.url);
const recordsFile = new URL("metadata.json", dataDir);
const sites = JSON.parse(await readFile(new URL("sites.json", dataDir), "utf8"));
const records = JSON.parse(await readFile(recordsFile, "utf8"));
const pending = [...sites];
let updated = 0;

async function refresh() {
  while (pending.length) {
    const site = pending.shift();
    try {
      const response = await fetch(site.url, {
        headers: { "User-Agent": "FrameAtlas/1.0", Accept: "text/html", "Accept-Language": "en,zh;q=0.8" },
        signal: AbortSignal.timeout(25000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      if (!/text\/html|application\/xhtml\+xml/i.test(response.headers.get("content-type") || "")) {
        throw new Error("返回内容不是 HTML");
      }
      const parsed = parseHomepage(await response.arrayBuffer(), response.headers.get("content-type") || "");
      records[site.slug] = { ...parsed, sourceUrl: response.url, fetchedAt: new Date().toISOString() };
      updated++;
      console.log(`已更新 ${site.name}`);
    } catch (error) {
      process.exitCode = 1;
      console.warn(`保留 ${site.name} 的上次快照 · ${error.message}`);
    }
  }
}

await Promise.all(Array.from({ length: 4 }, refresh));
if (updated) {
  const temp = new URL(`metadata.${randomUUID()}.tmp`, dataDir);
  try {
    await writeFile(temp, JSON.stringify(records, null, 2) + "\n");
    await rename(temp, recordsFile);
  } finally {
    await rm(temp, { force: true });
  }
}
console.log(`本次更新 ${updated} / ${sites.length} 个站点`);
