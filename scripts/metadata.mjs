import { isUtf8 } from "node:buffer";
import { loadBuffer } from "cheerio";

const normalize = (value) => value?.replace(/\s+/g, " ").trim() || "";
const interstitial = /just a moment|verifying your browser|access denied|attention required|checking your browser|^40[134] (?:forbidden|error|not found)|domain (?:is )?for sale|^security checkpoint|verify you are human|^请稍候[。. …]*$|正在验证您的浏览器/i;

export function parseHomepage(bytes, contentType = "", descriptionSelector) {
  const charset = contentType.match(/charset\s*=\s*["']?([^;\s"']+)/i)?.[1];
  const buffer = Buffer.from(bytes);
  const $ = loadBuffer(buffer, { encoding: { transportLayerEncodingLabel: charset, defaultEncoding: isUtf8(buffer) ? "utf-8" : "windows-1252" } });
  const values = new Map();
  for (const { attribs } of $("meta").toArray()) {
    const value = normalize(attribs.content);
    const key = (attribs.name || attribs.property || "").toLowerCase();
    if (key && value && !values.has(key)) values.set(key, value);
  }
  // Some sites stream document metadata after the head. Skip SVG image titles.
  const documentTitle = normalize($("head title").first().text() || $("title").filter((_, el) => !$(el).parents("svg").length).first().text());
  const titleSource = documentTitle ? "title" : ["og:title", "twitter:title"].find((key) => values.has(key)) || "";
  const title = documentTitle || values.get(titleSource) || "";
  const metaKey = ["description", "og:description", "twitter:description"].find((key) => values.has(key));
  // Only use body copy from a reviewed site introduction. A generic first paragraph is often a film synopsis.
  const description = values.get(metaKey) || (descriptionSelector && normalize($(descriptionSelector).first().text())) || "";
  const descriptionSource = metaKey || (description ? descriptionSelector : "");
  if (interstitial.test(title) || $("form#challenge-form, #cf-challenge-running").length) throw new Error("站点返回了访问验证或域名停放页面");
  const manifestHref = !description && $("link[rel~=manifest][href]").first().attr("href");
  return { title, description, titleSource, descriptionSource, manifestHref };
}
