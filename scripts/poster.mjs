import { createHash, randomUUID } from "node:crypto";
import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

export async function readBytes(response, limit) {
  if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);
  const reader = response.body.getReader();
  const chunks = [];
  let length = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > limit) throw new Error("Source exceeds capture limit");
      chunks.push(value);
    }
    return Buffer.concat(chunks, length);
  } finally {
    await reader.cancel();
  }
}

export async function savePoster(bytes, { tag, url }, pageUrl, directory) {
  const img = sharp(bytes, { limitInputPixels: 30_000_000 });
  const { width, height, format } = await img.metadata();
  if (!["jpeg", "png", "webp", "avif", "heif", "gif"].includes(format) ||
      !width || !height || Math.min(width, height) < 150 || Math.max(width, height) < 300 ||
      width / height > 4 || height / width > 3) return;
  const { data, info } = await img.rotate().resize({ width: 960, height: 960, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
  const name = createHash("sha256").update(data).digest("hex").slice(0, 24) + ".webp";
  await mkdir(directory, { recursive: true });
  const temp = join(directory, randomUUID() + ".tmp");
  try {
    await writeFile(temp, data);
    await rename(temp, join(directory, name));
  } finally {
    await rm(temp, { force: true });
  }
  return { path: "/posters/" + name, width: info.width, height: info.height, sourceUrl: url, pageUrl, tag };
}

export async function capturePoster(images, pageUrl, directory, previous) {
  for (const image of images) {
    if (/(?:^|[/_.-])(?:favicon|logo|placeholder)(?:[/_.-]|$)/i.test(new URL(image.url).pathname)) continue;
    try {
      const response = await fetch(image.url, { signal: AbortSignal.timeout(10000) });
      const bytes = await readBytes(response, 8_000_000);
      const poster = await savePoster(bytes, image, pageUrl, directory);
      if (poster) return poster;
    } catch {
      if (previous?.pageUrl === pageUrl && previous.sourceUrl === image.url) return previous;
    }
  }
}
