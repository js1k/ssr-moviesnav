import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { AwsClient } from "aws4fetch";
import mime from "mime-types";

function required(name) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing build environment variable: ${name}`);
  return value;
}

const publicBase = required("R2_PUBLIC_BASE_URL").replace(/\/+$/, "") + "/";
const endpoint = required("R2_BUCKET_ENDPOINT").replace(/\/+$/, "");
const client = new AwsClient({
  service: "s3", region: "auto", retries: 5,
  accessKeyId: required("R2_ACCESS_KEY_ID"), secretAccessKey: required("R2_SECRET_ACCESS_KEY"),
});
const { config } = JSON.parse(await readFile(".next/required-server-files.json", "utf8"));
if (!config.assetPrefix.startsWith(publicBase) || !config.assetPrefix.slice(publicBase.length)) {
  throw new Error("Next.js was built without the deployment's R2 asset prefix. Check R2_PUBLIC_BASE_URL and VERCEL_URL.");
}
const keyPrefix = config.assetPrefix.slice(publicBase.length);

async function collect(directory, prefix) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const path = join(directory, entry.name);
    const key = prefix + "/" + entry.name;
    if (entry.isDirectory()) files.push(...await collect(path, key));
    if (entry.isFile()) files.push({ path, key });
  }
  return files;
}

async function upload({ path, key }) {
  const encodedKey = key.split("/").map(encodeURIComponent).join("/");
  const response = await client.fetch(`${endpoint}/${encodedKey}`, {
    method: "PUT",
    body: await readFile(path),
    headers: {
      "Content-Type": mime.contentType(mime.lookup(path) || "application/octet-stream"),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
    signal: AbortSignal.timeout(90_000),
  });
  if (!response.ok) throw new Error(`R2 upload failed for ${key} (HTTP ${response.status})`);
  await response.body?.cancel();
}

const files = [
  ...await collect("public", keyPrefix),
  ...await collect(".next/static", keyPrefix + "/_next/static"),
];
for (let offset = 0; offset < files.length; offset += 12) {
  await Promise.all(files.slice(offset, offset + 12).map(upload));
}
console.log(`Uploaded ${files.length} static assets to ${config.assetPrefix}/`);
