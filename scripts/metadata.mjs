import { isUtf8 } from "node:buffer";
import { loadBuffer } from "cheerio";

const normalize = (value) => value?.replace(/\s+/g, " ").trim() || "";
const interstitial = /just a moment|verifying your browser|access denied|attention required|checking your browser|^40[134] (?:forbidden|error|not found)|domain (?:is )?for sale|^security checkpoint|verify you are human|^请稍候[。. …]*$|正在验证您的浏览器/i;
const imageTags = ["og:image:secure_url", "og:image", "og:image:url", "twitter:image", "twitter:image:src"];

function webUrl(value, base) {
  try {
    const url = new URL(value, base);
    if (["https:", "http:"].includes(url.protocol) && !url.username && !url.password) return url.href;
  } catch { /* Ignore malformed optional metadata. */ }
}

export function sameSite(source, destination) {
  const host = (url) => new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  const a = host(source);
  const b = host(destination);
  return a === b || a.endsWith("." + b) || b.endsWith("." + a);
}

export function parseHomepage(bytes, contentType = "", pageUrl) {
  const charset = contentType.match(/charset\s*=\s*["']?([^;\s"']+)/i)?.[1];
  const buffer = Buffer.from(bytes);
  const $ = loadBuffer(buffer, { encoding: { transportLayerEncodingLabel: charset, defaultEncoding: isUtf8(buffer) ? "utf-8" : "windows-1252" } });
  $("template, noscript").remove();
  const base = webUrl($("base[href]").first().attr("href") || pageUrl, pageUrl) || pageUrl;
  const values = new Map();
  const images = [];
  let description = "";
  for (const { attribs } of $("meta[content]").toArray()) {
    const value = normalize(attribs.content);
    if (!value) continue;
    const name = attribs.name?.trim().toLowerCase();
    const key = attribs.property?.trim().toLowerCase() || name;
    if (name === "description" && !description) description = attribs.content;
    if (key && !values.has(key)) values.set(key, value);
    if (imageTags.includes(key)) {
      const url = webUrl(value, base);
      if (url) images.push({ tag: key, url });
    }
  }
  const documentTitle = normalize($("head title").first().text() || $("title").filter((_, el) => !$(el).parents("svg").length).first().text());
  const titleSource = documentTitle ? "title" : ["og:title", "twitter:title"].find((key) => values.has(key)) || "";
  const title = documentTitle || values.get(titleSource) || "";
  if (interstitial.test(title) || $("form#challenge-form, #cf-challenge-running").length) throw new Error("站点返回了访问验证或域名停放页面");
  images.sort((a, b) => imageTags.indexOf(a.tag) - imageTags.indexOf(b.tag));
  return { title, titleSource, description, descriptionSource: description ? "description" : "", images: images.filter((a, i) => images.findIndex((b) => b.url === a.url) === i) };
}
